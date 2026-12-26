// The songs, written by hand, one for a puzzle (Marcos, 26 Dec: "there's usually a set of moves that make the puzzle 3 stars, so we can
// predict which pieces are going to move first and after which. Use that logic to make up the song, the full song"). Ten to a set: see the sets, at the end.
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
import UNIVERSITY from './sets/university.mjs';
import PAIRS from './sets/pairs.mjs';
import PRESSURE from './sets/pressure.mjs';
import GRANDMASTER from './sets/grandmaster.mjs';
const ALL=[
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
// ---- 006, First steps: knight, bishop, pawn, queen; and at the end the queen and the bishop step round each other to the red square ("there's a roundabout
// kinda feel with the bishop and the queen and the end that ought to be pretty melodic"). A merry-go-round: a quick waltz, accordion and harp; celesta, clarinet, flute, cello.
// round: what goes on under the tune when it is not a plain second: the bishop's own melody, turning the other way. pair: once the pawn is crowned these two keep dancing
{id:'fair',name:"Merry-go-round",line:'n b p',m:6,beat:2,bpm:148,key:10,groove:'carousel',top:79,pair:'pb',
 cast:{p:[73,96,77],n:[8,106,80],b:[71,92,64],low:[42,88,46]},vamp:['C|F|C|G',"z6|z2 a2 c'2|z6|z2 b2 d'2"],
 prog:'C|Em|F|C|Dm|G|C|G|Em|Am|Dm|G|C|F|G|C',
 tune:"e'4 d' e'|g'4 e'2|c'4 b c'|e'4 c'2|a2 d'2 f'2|b2 d'2 g'2|g'3 f' e'2|d'4 g'2|"+
  "g'2 b'3 a'|a'3 g' e'2|f'2 a'3 g'|g'3 f' d'2|e'2 g'3 f'|f'3 e' c'2|d'2 e' f' d' b|c'2 g2 c' d'",
 round:{b:"c' d' e' d' c' g|b c' d' c' b g|a b c' b a f|g a c' a g e|f e d e f a|g f d f g b|c' b g b c' e'|d' c' b a b g|e f g f g b|c' b a b c' e'|a g f g f d|b a g a b d'|g f e f e c|a g f g a c'|b c' d' c' b g|c' b g a c' b"},
 low:'C4 G,2|E4 B,2|F4 C2|E4 C2|D4 A,2|G,4 D2|C4 E2|G,4 B,2|E4 B,2|A,4 E2|D4 A,2|G,4 B,2|C4 G,2|F,4 A,2|G,4 D2|C4 G,2',
 win:["C|Em|F|C|F|G|C|C","e'3 e' d' e'|g'3 e' b'2|c''3 b' a'2|g'2 e'2 c'2|a'2 c''3 a'|b'2 a' b' d''2|c''2 g' e' g' b'|c''6"],fail:['Cm|Gm|Ab|Cm',"_e'4 d' _e'|g'3 f' d'2|c'4 _b c'|g6",'b'],
 blue:'Am|Em7|Am7|Am7|Dm|Em7|Am|Em|Em7|Am|Dm7|Em7|Am7|Dm7|Em7|Am'},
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
{id:'beach',name:"Sandy Shoes",line:'r n r p',m:8,beat:2,bpm:122,key:0,groove:'calypso',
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
// ---- 012, Clear the lane: rook, bishop, pawn, queen. Out to sea with the wind behind: two guitars at a gallop, a far horn; trumpet, oboe, flute, cello
{id:'sail',name:"Full Sail",line:'r b r p',m:8,beat:2,bpm:124,key:5,groove:'sail',
 cast:{p:[73,98,70],b:[68,84,72],r:[56,80,66],low:[42,92,46]},vamp:['C|F|C|G',"z8|z4 a2 c'2|z8|z4 b2 d'2"],
 prog:'C|G|Am|F|C|G|F|G|Am|Em|F|C|Dm|F|G|G',
 tune:"g2 c'2 e'3 d'|d'4 b2 g2|a2 c'2 e'3 g'|f'3 e' c'2 a2|g2 c'2 e'2 g'2|b'3 a' g'2 d'2|a'3 g' f'2 c'2|d'3 e' d'2 b2|"+
  "c''3 b' a'2 e'2|b'3 a' g'2 e'2|a'3 g' f'2 a'2|g'3 f' e'2 c'2|d'2 f'2 a'3 f'|c'2 f'2 a'2 c''2|b'3 a' g'2 b'2|d''3 b' g'2 d'2",
 low:'C4 G,4|G,4 B,4|A,4 C4|F,4 A,4|C4 E4|G,4 D4|F,4 C4|G,4 B,4|A,4 E4|E4 B,4|F,4 C4|C4 G,4|D4 A,4|F,4 C4|G,4 D4|G,4 B,4',
 win:["C|G|F|G|C","g2 c'2 e'2 g'2|b'3 a' g'2 d'2|a'3 b' c''2 a'2|b' a' b' d'' b'2 g'2|c''2 g' e' c''4"],fail:['Cm|Gm|Ab|Cm',"g2 c'2 _e'3 d'|d'4 _b2 g2|_a2 c'2 _e'3 c'|g8",'b'],
 blue:'Am|Em|Am7|Dm7|Am7|Em|Dm7|Em7|Am|Em|Dm|Am7|Dm|Dm7|Em|Em7'},
// ---- 013, Hide N Seek: rook, pawn, queen. A rainy day indoors: one piano; english horn, clarinet, a music box for a knight, double bass
{id:'rain',name:"Rainy Window",line:'r p',m:8,beat:2,bpm:100,key:10,groove:'rain',
 cast:{p:[71,78,72],n:[10,106,82],r:[69,82,66],low:[43,92,44]},vamp:['CM7|FM7|CM7|G',"z8|z4 e'2 c'2|z8|z4 d'2 b2"],
 prog:'C|Am7|F|G|Em7|Am7|Dm7|G7|FM7|G|Em7|Am7|Dm7|Em7|FM7|G',
 tune:"g4 e'2 d'2|c'4 g2 a2|c'4 a'2 g'2|d'4 b2 g2|b4 g'2 e'2|c'4 e'2 g2|a2 d'2 f'2 c'2|d'4 f'2 d'2|"+
  "a2 c'2 e'4|d'2 b2 g4|g2 b2 d'4|c'2 a2 e4|f2 a2 c'2 d'2|e'4 b2 g2|a2 c'2 e'2 a'2|g'4 d'2 b2",
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 B,4|E4 G,4|A,4 C4|D4 A,4|G,4 B,4|F,4 A,4|G,4 D4|E4 B,4|A,4 E4|D4 F4|E4 B,4|F4 C4|G,8',
 win:["C|Am|F|G|C","g2 e' d' e'2 g'2|c'2 g a c'2 e'2|c'2 a' g' a'2 c'2|d' g' b' g' a'2 b'2|c''2 g'2 c''4"],fail:['Cm|AbM7|Fm7|Cm',"g4 _e'2 d'2|c'4 g2 _a2|c'4 _e'2 c'2|g8",'r'],
 blue:'Am7|FM7|Dm7|Em7|Em7|Am7|Dm7|Em7|Am7|Em7|Em7|Am|Dm7|Em7|Am7|Em7'},
// ---- 014, Poisoned rook: rook, knight, pawn, queen. After dark by the pond: a vibraphone blinking, a hum; bassoon, kalimba, ocarina, double bass
{id:'glow',name:"Fireflies",line:'r n p',m:8,beat:2,bpm:108,key:6,groove:'glow',
 cast:{p:[79,94,79],n:[108,112,78],r:[70,92,58],low:[43,92,44]},vamp:['C|F|C|G',"z8|z3 c' z2 a2|z8|z3 d' z2 b2"],
 prog:'C|Am7|F|G|Em7|Am|Dm7|G|F|C|Dm7|Am|F|Em7|Dm7|G',
 tune:"e'3 d' g2 c'2|e'4 c'2 a2|f'3 e' a2 c'2|d'4 b2 g2|g'3 e' b2 d'2|c'4 e'2 a2|a2 c'2 d'2 f'2|g'3 f' d'2 b2|"+
  "a'3 g' f'2 c'2|g'3 e' c'2 g2|f'3 d' a2 c'2|e'3 c' a2 e'2|f'2 a'2 c''3 a'|b'3 g' e'2 d'2|f'2 d'2 a'2 f'2|g'4 d'2 b2",
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 D4|E4 B,4|A,4 C4|D4 A,4|G,4 B,4|F,4 A,4|C4 E4|D4 A,4|A,4 E4|F,4 C4|E4 B,4|D4 A,4|G,4 B,4',
 win:["C|Am|F|G|C","e'3 d' g'2 e'2|c''3 b' a'2 e'2|f'2 a'2 c''2 a'2|b'2 a' b' d''2 b'2|c''2 g'2 c''4"],fail:['Cm|Ab|Fm|Cm',"_e'3 d' g2 c'2|_e'4 c'2 _a2|f'3 _e' _a2 c'2|g8",'r'],
 blue:'Am7|Am|Dm7|Em7|Em7|Am|Dm7|Em7|Dm7|Am7|Dm7|Am|Dm7|Em7|Dm7|Em7'},
// ---- 015, Knight's errand: knight, bishop, pawn, queen. Letters to deliver: guitar and brushes like a little train; hammered dulcimer, clarinet, recorder, trombone
{id:'mail',name:"The Mail Run",line:'n b p',m:8,beat:2,bpm:128,key:7,groove:'train',
 cast:{p:[74,94,72],n:[15,110,74],b:[71,92,64],low:[57,78,46]},vamp:['C|F|C|G',"z8|z4 a c' f'2|z8|z4 b d' g'2"],
 prog:'C|C|F|C|G|G|C|G|F|F|C|Am|Dm|G|C|G',
 tune:"g a c' d' e'2 c'2|g' e' d' c' a2 g2|a c' f' g' a'2 f'2|e' g' e' d' c'2 g2|b d' g' a' b'2 g'2|a' g' f' d' b2 d'2|c' d' e' g' c''2 g'2|b' a' g' e' d'2 b2|"+
  "c''2 a' f' c'2 a2|a' f' c' a f2 a2|g'2 e' c' g2 c'2|e' d' c' b a2 e'2|f' e' f' a' d'2 f'2|g' f' g' b' d'2 g'2|e' g' c'' g' e'2 c'2|d' e' d' b g2 b2",
 low:'C4 G,4|E4 G,4|F,4 C4|C4 G,4|G,4 D4|B,4 G,4|C4 E4|G,4 D4|F,4 C4|A,4 F,4|C4 G,4|A,4 E4|D4 A,4|G,4 B,4|C4 G,4|G,4 B,4',
 win:["C|C|F|G|C","g a c' d' e'2 g'2|c'' g' e' d' c'2 g'2|a c' f' g' a'2 c''2|b' a' g' a' b'2 d''2|c'' z c'' z c''4"],fail:['Cm|Cm|Fm|Cm',"g _b c' d' _e'2 c'2|g' _e' d' c' _b2 g2|_a c' f' g' _a'2 f'2|g8",'b'],
 blue:'Am7|Am7|Dm7|Am7|Em7|Em7|Am7|Em7|Dm7|Dm7|Am7|Am|Dm7|Em7|Am7|Em7'},
// ---- 016, Shut the row: rook, knight, pawn, queen. An old town in the evening, five notes for the most part: harp and marimba, a skin drum; cello, koto, shakuhachi, double bass
{id:'lantern',name:"Paper Lanterns",line:'r n p',m:8,beat:2,bpm:112,key:0,groove:'lantern',
 cast:{p:[77,94,78],n:[107,110,72],r:[42,94,60],low:[43,94,44]},vamp:['C|Am|C|G',"z8|z4 a c' e'2|z8|z4 b d' g'2"],
 prog:'C|C|Am|Am|F|C|G|G|Am|Em|F|C|Dm|Am|G|G',
 tune:"e'3 g' e'2 d'2|c'4 g2 c'2|a3 c' e'2 d'2|c'3 d' a2 g2|a2 c'2 a'3 g'|g'3 e' c'2 e'2|d'3 e' g'2 d'2|g'2 e' d' b2 d'2|"+
  "a'3 g' e'2 c'2|g'3 e' b2 e'2|a'3 c'' a'2 f'2|g'2 e'2 c'2 g2|a2 d'2 f'3 d'|e'3 d' c'2 a2|b2 d'2 g'3 a'|g'3 e' d'2 b2",
 low:'C4 G,4|E4 C4|A,4 E4|C4 A,4|F,4 C4|C4 E4|G,4 B,4|D4 G,4|A,4 C4|E4 B,4|F,4 A,4|C4 G,4|D4 A,4|A,4 E4|G,4 D4|G,4 B,4',
 win:["C|Am|F|G|C","e'3 g' e'2 g'2|a'3 g' e'2 c''2|a'2 c''3 a' f'2|b'2 a' b' d''2 b'2|c''2 g' e' c''4"],fail:['Cm|Ab|Fm|Cm',"_e'3 g' _e'2 c'2|c'4 _a2 c'2|_a2 c'2 f'3 _e'|g8",'r'],
 blue:'Am7|Am7|Am|Am|Dm7|Am7|Em7|Em7|Am|Em|Dm|Am7|Dm|Am|Em7|Em7'},
// ---- 017, First things first: knight, pawn, queen. The children's parade: a side drum, a tuba, horns after the beat; xylophone, fife, tuba
{id:'parade',name:"Little Parade",line:'n p',m:8,beat:2,bpm:120,key:10,groove:'march',
 cast:{p:[72,90,84],n:[13,108,80],low:[57,82,46]},vamp:['C|F|C|G',"z8|z4 c' a f2|z8|z4 d' b g2"],
 prog:'C|G|C|F|C|Am|Dm|G|C|F|G|C|F|Em|Dm|G',
 tune:"c' e' g' e' c'2 g2|b d' g' d' b2 g2|c' e' g' c'' g'2 e'2|a' g' f' e' f'2 a'2|g' e' c' e' g'2 e'2|a' e' c' e' a'2 e'2|f' e' d' e' f'2 a'2|g' a' g' f' d'2 g2|"+
  "e'2 e' f' g'2 e'2|f'2 f' g' a'2 f'2|g'2 g' a' b'2 g'2|c''2 b' a' g'2 e'2|a'2 g' f' c'2 f'2|g'2 f' e' b2 e'2|f'2 e' d' a2 d'2|g' f' e' d' b2 g2",
 low:'C4 G,4|G,4 D4|C4 E4|F4 C4|C4 G,4|A,4 E4|D4 A,4|G,4 B,4|C4 G,4|F,4 C4|G,4 D4|C4 G,4|F,4 A,4|E4 B,4|D4 A,4|G,4 B,4',
 win:["C|F|G|G|C","c' e' g' c'' g'2 e'2|f'2 f' g' a'2 f'2|g'2 g' a' b'2 g'2|d'' b' g' b' d''2 b'2|c'' g' e' g' c''4"],fail:['Cm|Gm|Ab|Cm',"c' _e' g' _e' c'2 g2|_b d' g' d' _b2 g2|c' _e' _a' g' _e'2 c'2|g8",'low'],
 blue:'Am|Em|Am7|Dm7|Am7|Am|Dm|Em7|Am7|Dm7|Em7|Am7|Dm7|Em|Dm7|Em7'},
// ---- 018, Free knight: bishop, pawn, queen. The first morning of snow: celesta, plucked strings and little bells; french horn, flute, cello
{id:'snow',name:"First Snow",line:'b p',m:8,beat:2,bpm:112,key:4,groove:'snow',
 cast:{p:[73,92,81],b:[60,92,63],low:[42,88,46]},vamp:['C|F|C|G',"z8|z4 c'2 a2|z8|z4 d'2 b2"],
 prog:'C|Em7|F|C|Am7|Dm7|F|G|C|Em7|F|Fm6|C|Am7|Dm7|G',
 tune:"g'4 e'2 c'2|d'3 e' b2 g2|a2 c'2 f'3 e'|e'4 c'2 g2|c'2 e'2 a'3 g'|f'3 e' d'2 a2|c'2 d' e' f'2 a'2|g'4 d'2 b2|"+
  "c''4 g'2 e'2|b'3 g' e'2 d'2|a'3 f' c'2 f'2|_a'3 f' d'2 c'2|g'3 e' c'2 e'2|a'3 g' e'2 c'2|d'2 f'2 a'2 f'2|g'2 d'2 b2 d'2",
 low:'C4 G,4|E4 B,4|F,4 C4|C4 E4|A,4 E4|D4 A,4|F,4 A,4|G,4 D4|C4 G,4|E4 B,4|F,4 C4|F,4 _A,4|C4 E4|A,4 C4|D4 A,4|G,4 B,4',
 win:["C|Em|F|G|C","g'4 e'2 g'2|b'3 g' e'2 b'2|a'2 c''2 f'2 a'2|b'3 a' b'2 d''2|c''2 g'2 c''4"],fail:['Cm|Gm|Ab|Cm',"g'4 _e'2 c'2|d'3 _e' _b2 g2|_a2 c'2 _e'3 c'|g8",'b'],
 blue:'Am7|Em7|Dm7|Am7|Am7|Dm7|Dm7|Em7|Am|Em7|Dm7|Fm6|Am7|Am7|Dm7|Em7'},
// ---- 019, Poisoned rook: knight, rook, pawn, queen. The night of the harvest, everyone on the floor: a slip jig, guitar and frame drum; guitar, accordion, fiddle, cello
{id:'harvest',name:"Harvest Dance",line:'n r n p',m:9,beat:3,bpm:94,key:2,groove:'slip',
 cast:{p:[110,94,79],n:[25,116,64],r:[21,84,64],low:[42,92,46]},vamp:['C|F|C|G',"z9|z6 a2 c'|z9|z6 b2 d'"],
 prog:'C|C|F|G|C|Am|Dm|G|F|C|Dm|Am|F|G|Am|G',
 tune:"g' e' c' e'2 g' g'2 e'|g' a' g' e'2 c' c'2 d'|f' a' f' c'2 f' a'2 f'|g' f' d' b2 d' g2 b|c' d' e' g'2 e' c''2 g'|a' g' e' c'2 e' a'2 e'|f' e' d' a2 d' f'2 d'|g' a' b' d''2 b' g'3|"+
  "a'2 f' c''2 a' f'2 c'|g'2 e' c''2 g' e'2 c'|f'2 d' a'2 f' d'2 a|e'2 c' a'2 e' c'2 a|f' g' a' c''2 a' f'2 a'|g' a' b' d''2 b' g'2 b'|c'' b' a' e'2 a' c''2 a'|b' a' g' d'2 g' b2 d'",
 low:'C3 G,3 C3|E3 C3 G,3|F,3 A,3 C3|G,3 B,3 D3|C3 E3 G,3|A,3 C3 E3|D3 F,3 A,3|G,3 B,3 D3|F,3 C3 A,3|C3 G,3 E3|D3 A,3 F,3|A,3 E3 C3|F,3 A,3 C3|G,3 D3 B,3|A,3 C3 E3|G,3 B,3 D3',
 win:["C|C|F|G|C","g' e' c' e'2 g' g'2 e'|c'' g' e' g'2 c'' c''2 g'|a' c'' a' f'2 a' c''2 a'|b' a' b' g'2 b' d''2 b'|c''9"],fail:['Cm|Fm|Gm|Cm',"g' _e' c' _e'2 g' g'2 _e'|f' _a' f' c'2 f' _a'2 f'|d' _b g _b2 d' d'2 _b|g9",'r'],
 blue:'Am7|Am7|Dm7|Em7|Am7|Am|Dm|Em7|Dm7|Am7|Dm|Am|Dm7|Em7|Am|Em7'},
// ---- 020, Corner the knight: rook, bishop, pawn, queen. The last of a set: slow, in the minor, a heart beating under a piano. Once the pawn is crowned it is epic to the
// end ("After queen promotion on the final set songs it should get epic, fanfare for final puzzles actually becomes soothing"), and the ending lets it all go, in the major;
// french horn, english horn, flute, double bass
{id:'crown',name:"One Step Left",line:'b r b p',m:6,beat:2,bpm:84,key:3,groove:'solemn',epic:1,
 cast:{p:[73,92,75],b:[69,84,67],r:[60,98,60],low:[43,98,43]},vamp:['Am|F|Am|G',"z6|z2 c'2 a2|z6|z2 d'2 b2"],
 prog:'Am|F|C|G|Dm|Am|F|G|F|G|Em|Am|F|G|Am|E',
 tune:"a4 c'2|c'3 b a2|g4 c'2|d'4 b2|d'3 e' f'2|e'4 c'2|a2 c'2 f'2|d'4 g'2|"+
  "a'4 f'2|g'3 f' d'2|e'4 b2|c'3 d' e'2|f'3 e' c'2|d'3 c' b2|c'2 e'2 a'2|b4 e'2",
 low:'A,4 E2|F,4 A,2|C4 G,2|G,4 B,2|D4 A,2|A,4 C2|F,4 C2|G,4 D2|F4 C2|G,4 B,2|E4 G,2|A,4 E2|F,4 A,2|G,4 B,2|A,4 C2|E,6',
 win:["C|Am|F|C|F|G|C|C","c'4 e'2|e'3 d' c'2|a2 c'2 f'2|e'4 c'2|a'4 f'2|g'3 f' d'2|e'4 d'2|c'6"],fail:['Cm|Ab|Eb|Cm',"c'4 _e'2|_e'3 d' c'2|_b4 _e'2|g6",'r'],
 blue:'Am|Dm7|Am7|Em7|Dm|Am|Dm7|Em7|Dm7|Em7|Em|Am|Dm7|Em7|Am|Em'},
// ---- School's last: the last bell of the year. Slow and in the minor, a piano tolling and a heart under it; its first four notes are School's own, the ones
// every School song signs off with. Crowned, it is epic to the end; the ending lets go in the major. Clarinet, kalimba, cello, double bass
{id:'bell',name:"The Last Bell",line:'n r n p',m:8,beat:2,bpm:76,key:7,groove:'vigil',epic:1,
 cast:{p:[71,92,72],n:[108,112,76],r:[42,96,58],low:[43,98,43]},vamp:['Am|F|Am|E',"z8|z4 c'2 a2|z8|z4 d'2 b2"],
 prog:'Am|Em|F|C|Dm|Am|Dm|E|C|G|Am|F|Dm|Am|F|E',
 tune:"e2 a3 b c'2|e'6 d'2|c'4 a2 c'2|g6 e2|f2 a2 d'4|c'6 a2|a2 d'2 f'2 d'2|e'8|"+
  "g'4 e'2 g'2|d'6 b2|c'2 e'2 a'4|a'3 g' f'2 c'2|d'2 f'2 a'4|e'6 c'2|f'4 d'2 c'2|b6 ^g2",
 low:'A,4 E4|E4 B,4|F,4 C4|C4 G,4|D4 A,4|A,4 E4|D4 F,4|E4 B,4|C4 G,4|G,4 D4|A,4 E4|F,4 C4|D4 A,4|A,4 C4|F,4 A,4|E,8',
 win:["C|Am|F|G|Em|F|G|C","g2 c'2 d'4|g'6 e'2|a'4 f'2 a'2|g'6 d'2|e'4 g'2 b'2|a'4 c''2 a'2|g'4 e'2 d'2|c'8"],fail:['Cm|Ab|Fm|Cm',"g2 c'2 d'4|_e'6 c'2|_a4 f4|g8",'r'],
 blue:'Am7|Em7|Dm7|Am7|Dm7|Am|Dm7|Em|Am7|Em7|Am|Dm7|Dm|Am7|Dm7|E'}
,...UNIVERSITY,...PAIRS,...PRESSURE,...GRANDMASTER];
// ---- the sets. Ten songs to a set: nine for its puzzles, twice over (the second time another way, which the game does with the same recordings), and
// the last for its last puzzle. What makes ten songs one set (Marcos, 26 Dec: "each set must have a common theme, melody or instrument so they feel like
// they belong but still distinct between puzzles"): a place the names keep to; sig, one instrument that plays every song's vamp figure and rings in
// everyone's bars, [General MIDI number, how hard there, how hard in the tag]; and tag, a few notes, the first of the set's finale, that the same
// instrument plays after every ending. A song not listed here waits for its set (Little Parade).
//   Kinder, home: the house and the village on an ordinary day. A music box. Do, mi, mi, re, do
//   School, a year out of doors: market, beach, lanterns, snow, harvest. A kalimba. Sol, do, re, sol
//   University, a port town away from home. A nylon guitar. Mi, sol, la, sol. From here on each set's songs are in sets/<id>.mjs
//   Pairs, things that come in twos: every song a duet (pair). A vibraphone. Mi, re, sol, mi
//   Pressure, the mountain, and the weather coming in. A pan flute. Do, sol, mi, sol, coming down
//   Grandmaster, the old concert hall after hours: twenty, one for each puzzle. A grand piano. Mi, sol, do, ti, sol
// The other eight sets of the puzzle box play these another way (sound.js, WAYS)
export const SETS=[
 {id:'kinder',name:'Home',sig:[10,52,96],tag:"c' e' e'2 d' c'4",songs:['house','pier','cafe','town','rain','fair','mill','bakery','road','crown']},
 {id:'school',name:'A year out of doors',sig:[108,62,104],tag:"g c' d'2 g'4",songs:['market','glow','beach','lantern','clock','snow','sail','mail','harvest','bell']},
 {id:'university',name:'A port town away from home',sig:[24,62,104],tag:"e' g' a'2 g'4",songs:['ferry','tram','library','quay','bike','letters','roofs','lamp','stairs','gown']},
 {id:'pairs',name:'Things that come in twos',sig:[11,58,100],tag:"e' d' g'2 e'4",songs:['bikes','tea','friends','shoes','swans','hands','echo','pond','dancers','candles']},
 {id:'pressure',name:'The mountain',sig:[75,56,100],tag:"c'' g' e'2 g'4",songs:['trail','cabin','clouds','goats','kettle','pines','snowed','fire','stars','ridge']},
 {id:'grandmaster',name:'The old concert hall after hours',sig:[0,60,104],tag:"e' g' c''2 b' g'4",songs:['hall','tuner','dust','velvet','cellist','notes','rehearsal','metronome','caretaker','stagedoor','posters','harpcase','balcony','coats','winds','interval','score','encore','lights','recital']}];
export const SCORE=SETS.flatMap(t=>t.songs.map(id=>{const S=ALL.find(x=>x.id===id);if(!S)throw Error('no song '+id);return {...S,set:t.id,sig:t.sig,tag:t.tag}}));
