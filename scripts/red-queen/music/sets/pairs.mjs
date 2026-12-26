// Pairs: things that come in twos. Every song is a duet: pair names the two pieces that keep singing together once the pawn is crowned, and round,
// where there is one, is the other one's own line instead of a plain second. A vibraphone signs every song. Mi, re, sol, mi.
export default [
// two bicycles down the same lane, one a little ahead: guitar after the beat, a harmonica; clarinet, marimba, oboe, bassoon
{id:'bikes',name:"Two Bicycles",line:'n b p',m:8,beat:2,bpm:110,key:7,groove:'polka',pair:'pb',band:{gtr:[24,70,.3],acc:[22,44,-.35],whis:[74,50,-.3]},
 cast:{p:[71,90,74],n:[12,108,72],b:[68,84,70],low:[70,84,48]},vamp:['C|F|C|G',"z8|z4 c'2 a2|z8|z4 d'2 b2"],
 prog:'C|G|C|F|C|G|Am|G|F|C|F|G|C|Am|Dm|G',
 tune:"e' f' g'2 e'2 c'2|d'2 b2 g4|c' d' e'2 g'2 e'2|f'2 a'2 c''4|g' f' e'2 c'2 e'2|d'2 g'2 b'4|c'' b' a'2 e'2 c'2|d'4 b2 d'2|"+
  "a' g' f'2 a'2 c''2|g'2 e'2 c'4|f' g' a'2 f'2 d'2|g'2 b'2 d''4|c''2 g'2 e'2 g'2|a'2 e'2 c'4|d' e' f'2 a'2 f'2|g'2 d'2 b2 g2",
 low:'C4 E4|G,4 B,4|C4 G,4|F,4 A,4|C4 E4|G,4 D4|A,4 E4|G,4 D4|F,4 C4|C4 G,4|F,4 A,4|G,4 D4|C4 E4|A,4 C4|D4 F4|G,4 D4',
 win:["C|G|C|F|G|C","e' f' g'2 e'2 c'2|d'2 b2 g2 b2|c' d' e'2 g'2 c''2|a'2 c''2 f'2 a'2|g'2 b'2 d''4|c''8"],fail:['Cm|Gm|Fm|Cm',"_e' f' g'2 _e'2 c'2|d'2 _b2 g4|c' d' _e'2 f'2 _a2|g8",'b'],
 blue:'Am|Em7|Am7|Dm7|Am7|Em7|Am|Em7|Dm7|Am7|Dm7|Em7|Am7|Am|Dm|Em7'},
// one pot, two cups, nobody in a hurry: a swing with the lamps low; muted trumpet, electric piano, trombone, double bass
{id:'tea',name:"Tea for Both",line:'r n p',m:8,beat:2,bpm:100,key:3,groove:'swing',swing:1,pair:'pr',
 cast:{p:[59,82,72],n:[4,100,72],r:[57,84,58],low:[43,90,44]},vamp:['C6|Am7|Dm7|G7',"z8|z4 e'2 c'2|z8|z4 d'2 b2"],
 prog:'C6|Am7|Dm7|G7|C6|Am7|Dm7|G7|F6|Em7|Dm7|G7|Em7|Am7|Dm7|G7',
 tune:"g2 c'2 e'3 d'|c'4 a2 c'2|a2 d'2 f'3 e'|d'4 b2 d'2|g2 c'2 e'2 g'2|a'4 g'2 e'2|f'2 a'2 f'2 d'2|g'4 d'4|"+
  "a'2 f'2 d'3 c'|b4 g2 b2|a2 c'2 f'3 e'|d'4 g2 b2|g2 b2 e'2 g'2|e'4 c'2 a2|d'2 f'2 a'2 f'2|g'4 d'2 b2",
 low:'C4 E4|A,4 C4|D4 A,4|G,4 B,4|C4 G,4|A,4 E4|D4 F4|G,4 D4|F,4 A,4|E4 B,4|D4 A,4|G,4 B,4|E4 G,4|A,4 E4|D4 F4|G,8',
 win:["C|Am|Dm|G|C","g2 c'2 e'2 g'2|a'4 g'2 e'2|f'2 a'2 c''2 a'2|g'2 b'2 d''4|c''8"],fail:['Cm|Ab|Fm|Cm',"g2 c'2 _e'3 d'|c'4 _a2 c'2|_a2 c'2 f'4|g8",'r'],
 blue:'Am7|Am7|Dm7|Em7|Am7|Am7|Dm7|Em7|Dm7|Em7|Dm7|Em7|Em7|Am7|Dm7|Em7'},
// two who have known each other since school, on a bench: a guitar picked thumb and fingers; fiddle, guitar, accordion, cello
{id:'friends',name:"Old Friends",line:'n b p',m:8,beat:2,bpm:100,key:0,groove:'folk',pair:'pb',band:{pick:[24,80,.25],acc:[22,36,-.35]},
 cast:{p:[110,88,76],n:[24,112,66],b:[21,82,68],low:[42,92,46]},vamp:['C|F|C|G',"z8|z4 a2 c'2|z8|z4 g2 b2"],
 prog:'C|F|C|G|Am|F|C|G|C|F|C|Am|F|C|G|C',
 tune:"g2 c'2 e'2 d'2|c'4 a4|g2 c'2 e'2 g'2|d'6 b2|c'2 e'2 a'2 g'2|f'4 c'4|e'2 g'2 e'2 c'2|d'4 g4|"+
  "e'2 g'2 c''2 g'2|a'4 f'2 a'2|g'2 e'2 c'2 e'2|a4 c'2 e'2|f'2 a'2 f'2 c'2|e'4 c'2 g2|b2 d'2 g'2 d'2|c'6 g2",
 low:'C4 G,4|F,4 A,4|C4 E4|G,4 B,4|A,4 E4|F,4 C4|C4 G,4|G,4 D4|C4 E4|F,4 C4|E4 C4|A,4 C4|F,4 A,4|C4 G,4|G,4 B,4|C4 G,4',
 win:["C|F|C|G|C","g2 c'2 e'2 g'2|a'4 f'2 a'2|g'2 c''2 e''2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Fm|Gm|Cm',"g2 c'2 _e'2 d'2|c'4 _a4|g2 _b2 d'4|c'8",'b'],
 blue:'Am7|Dm7|Am7|Em7|Am|Dm7|Am7|Em7|Am7|Dm7|Am7|Am|Dm7|Am7|Em7|Am7'},
// two pairs of shoes left on the mat: a marimba's boom and chick, little steps; someone whistling, xylophone, bassoon, tuba
{id:'shoes',name:"Shoes by the Door",line:'n b p',m:8,beat:2,bpm:108,key:5,groove:'shuffle',pair:'pb',band:{toy:[12,74,.25],clar:[73,44,-.3],bone:[60,42,-.3]},
 cast:{p:[78,88,82],n:[13,100,78],b:[70,92,56],low:[58,84,44]},vamp:['C|F|C|G',"z8|z4 f'2 c'2|z8|z4 g'2 d'2"],
 prog:'C|C|F|C|G|F|C|G|Am|Em|F|C|Dm|G|C|G',
 tune:"c'2 e'2 g' e' c'2|e'2 g'2 c''4|a2 c'2 f' c' a2|g4 e'4|b2 d'2 g' d' b2|a2 c'2 f'4|g2 c'2 e' c' g'2|d'4 b4|"+
  "a'2 c''2 a' e' c'2|g'2 b'2 g'4|f'2 a'2 c'' a' f'2|e'4 g'4|d'2 f'2 a' f' d'2|b2 d'2 g'4|e'2 g'2 c'' g' e'2|d'4 g4",
 low:'C4 G,4|C4 E4|F,4 C4|C4 G,4|G,4 D4|F,4 A,4|C4 E4|G,4 B,4|A,4 E4|E4 B,4|F,4 A,4|C4 G,4|D4 A,4|G,4 D4|C4 E4|G,4 B,4',
 win:["C|F|C|G|C","c'2 e'2 g' e' c'2|a2 c'2 f' c' a'2|g'2 c''2 e'' c'' g'2|b'2 d''2 g'4|c''8"],fail:['Cm|Fm|Gm|Cm',"c'2 _e'2 g' _e' c'2|_a2 c'2 f'4|g2 _b2 d'4|c'8",'b'],
 blue:'Am|Am7|Dm7|Am7|Em7|Dm7|Am7|Em7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7'},
// two swans on the canal, one turning as the other does: a boat song, six in a bar; oboe, harp, french horn, cello
{id:'swans',name:"Two Swans",line:'r n p',m:6,beat:3,bpm:66,key:9,groove:'lull',pair:'pr',
 cast:{p:[68,88,74],n:[46,106,72],r:[60,92,62],low:[42,90,46]},vamp:['C|F|C|G',"z6|z3 a2 c'|z6|z3 b2 d'"],
 prog:'C|Am|F|G|C|Em|F|G|Am|Em|F|C|Dm|Am|F|G',
 tune:"e'3 g'2 e'|c'3 a3|f'3 a'2 f'|d'3 b3|e'3 g'2 c''|b'3 g'3|a'3 f'2 a'|g'3 d'3|"+
  "c''3 a'2 e'|g'3 e'3|a'3 f'2 c'|e'3 c'3|d'3 f'2 a'|e'3 c'3|f'3 a2 c'|d'3 b2 d'",
 round:{r:"g3 e2 g|e3 c2 e|a3 f2 a|g3 d2 g|g3 e2 c|g3 b3|c'3 a2 f|b3 g2 b|e3 a2 c'|b3 g2 e|c'3 a2 f|g3 e2 g|f3 a2 d|c3 e2 a|a3 f2 a|g3 b2 g"},
 low:'C3 G,3|A,3 E3|F,3 C3|G,3 D3|C3 E3|E3 B,3|F,3 A,3|G,3 B,3|A,3 C3|E3 G,3|F,3 C3|C3 G,3|D3 A,3|A,3 E3|F,3 A,3|G,6',
 win:["C|Am|F|G|C|C","e'3 g'2 e'|c'3 e'2 a'|f'3 a'2 c''|b'3 d''3|c''3 g'2 e'|c''6"],fail:['Cm|Ab|Fm|Cm',"_e'3 g'2 _e'|c'3 _a3|f3 _a2 c'|g6",'r'],
 blue:'Am|Am7|Dm7|Em7|Am7|Em|Dm7|Em7|Am|Em7|Dm7|Am7|Dm|Am|Dm7|Em7'},
// a walk with nowhere to get to: a waltz on a celesta, one stepping up while the other steps down; flute, music box, clarinet, bassoon
{id:'hands',name:"Hand in Hand",line:'n b p',m:6,beat:2,bpm:112,key:7,groove:'waltz',pair:'pb',band:{keys:[8,62,.12],clar:[71,54,-.3]},
 cast:{p:[73,90,77],n:[10,104,80],b:[71,86,66],low:[70,84,50]},vamp:['C|F|C|G',"z6|z2 a2 c'2|z6|z2 b2 d'2"],
 prog:'C|G|Am|F|C|G|F|G|Am|Em|F|C|Dm|G|C|G',
 tune:"c'2 e'2 g'2|g'4 d'2|a2 c'2 e'2|f'4 c'2|e'2 g'2 c''2|b'4 g'2|a'2 f'2 c'2|d'4 b2|"+
  "c'2 e'2 a'2|g'3 f' e'2|f'2 a'2 c''2|g'4 e'2|d'2 f'2 a'2|g'3 a' b'2|c''4 g'2|d'2 b2 g2",
 round:{b:"e'4 c'2|d'4 b2|e'4 c'2|c'4 a2|g4 e'2|d'4 g2|c'4 a2|b4 g2|e'4 c'2|b4 g2|c'4 a2|e'4 c'2|a4 f2|d'4 g2|e'4 g2|b4 d'2"},
 low:'C4 G,2|G,4 B,2|A,4 E2|F,4 A,2|C4 E2|G,4 D2|F,4 C2|G,4 B,2|A,4 C2|E4 B,2|F,4 A,2|C4 G,2|D4 F2|G,4 D2|C4 E2|G,6',
 win:["C|G|Am|F|G|C","c'2 e'2 g'2|g'4 d'2|a2 c'2 e'2|f'2 a'2 c''2|b'2 d''2 g'2|c''6"],fail:['Cm|Gm|Ab|Cm',"c'2 _e'2 g'2|g'4 d'2|_a2 c'2 _e'2|g6",'b'],
 blue:'Am|Em7|Am|Dm7|Am7|Em7|Dm7|Em7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7'},
// a call from one side of the valley and, a bar later, its answer: a guitar going round; ocarina, french horn, cello
{id:'echo',name:"Echo Across the Valley",line:'r p',m:6,beat:3,bpm:72,key:2,groove:'mill',pair:'pr',band:{harp:[24,74,.2]},
 cast:{p:[79,92,79],r:[60,94,60],low:[42,88,46]},vamp:['C|F|C|G',"z6|z3 f'2 c'|z6|z3 g'2 d'"],
 prog:'C|C|F|F|G|G|C|C|Am|Am|F|F|Dm|G|C|G',
 tune:"g'3 e'2 c'|e'3 c'3|a'3 f'2 c'|f'3 c'3|b'3 g'2 d'|g'3 d'3|c''3 g'2 e'|g'3 e'3|"+
  "a'3 e'2 c'|e'3 c'3|c''3 a'2 f'|a'3 f'3|d'3 f'2 a'|g'3 b'3|c''3 g'2 e'|d'3 b3",
 round:{r:"c'3 g3|g'3 e'2 c'|c'3 a3|a'3 f'2 c'|d'3 b3|b'3 g'2 d'|e'3 c'3|c''3 g'2 e'|e'3 c'3|a'3 e'2 c'|f'3 c'3|c''3 a'2 f'|a3 d'3|g'3 d'2 b|e'3 g'3|g'3 d'2 b"},
 low:'C3 G,3|C3 E3|F,3 C3|F,3 A,3|G,3 D3|G,3 B,3|C3 E3|C3 G,3|A,3 E3|A,3 C3|F,3 A,3|F,3 C3|D3 A,3|G,3 B,3|C3 E3|G,6',
 win:["C|F|G|C|C","g'3 e'2 c'|a'3 f'2 c''|b'3 g'2 d''|c''3 g'2 e'|c''6"],fail:['Cm|Fm|Gm|Cm',"g'3 _e'2 c'|_a'3 f'2 c'|g'3 d'2 _b|c'6",'r'],
 blue:'Am|Am7|Dm7|Dm|Em7|Em|Am7|Am|Am|Am7|Dm7|Dm|Dm|Em7|Am7|Em7'},
// the pond with the sky in it: where the tune climbs, its reflection goes down; a harp blinking, a celesta; english horn, kalimba, flute, cello
{id:'pond',name:"Mirror Pond",line:'n b p',m:8,beat:2,bpm:100,key:0,groove:'glow',pair:'pb',band:{vib:[46,64,.3],kal:[8,62,-.35]},
 cast:{p:[69,86,72],n:[108,110,78],b:[73,84,76],low:[42,90,46]},vamp:['C6|Am7|F6|G',"z8|z4 e'2 g'2|z8|z4 d'2 b2"],
 prog:'C6|Am7|F6|G|C6|Am7|Dm7|G|Em7|Am7|F6|C6|Dm7|Em7|F6|G',
 tune:"e'4 g'2 a'2|g'6 e'2|f'4 a'2 c''2|b'6 g'2|e'4 g'2 c''2|a'6 e'2|f'4 d'2 a2|b4 d'4|"+
  "g'4 b'2 d''2|c''6 a'2|a'4 f'2 d'2|e'6 g'2|d'4 f'2 a'2|g'6 b'2|a'4 c''2 a'2|g'4 d'2 b2",
 round:{b:"g'4 e'2 c'2|e'6 g'2|c''4 a'2 f'2|d'6 g'2|c''4 g'2 e'2|c'6 e'2|a4 d'2 f'2|g'4 d'4|d''4 b'2 g'2|e'6 a'2|d'4 f'2 a'2|g'6 e'2|a'4 f'2 d'2|b'6 g'2|c''4 a'2 c''2|b4 d'2 g'2"},
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 D4|C4 E4|A,4 C4|D4 A,4|G,4 B,4|E4 B,4|A,4 E4|F,4 A,4|C4 G,4|D4 F4|E4 G,4|F,4 C4|G,8',
 win:["C|Am|F|G|C","e'4 g'2 a'2|g'4 e'2 a'2|f'4 a'2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Ab|Fm|Cm',"_e'4 g'2 _a'2|g'6 _e'2|f'4 _a'2 c''2|g'8",'b'],
 blue:'Am7|Am7|Dm7|Em7|Am7|Am7|Dm7|Em7|Em7|Am7|Dm7|Am7|Dm7|Em7|Dm7|Em7'},
// the two little dancers that turn when the lid is opened: a music box, three in a bar; recorder, celesta, clarinet, cello
{id:'dancers',name:"The Dancers in the Box",line:'n b p',m:6,beat:2,bpm:108,key:5,groove:'box',pair:'pb',
 cast:{p:[74,90,79],n:[8,104,80],b:[71,86,66],low:[42,88,48]},vamp:['C|F|C|G',"z6|z2 c'2 a2|z6|z2 d'2 b2"],
 prog:'C|G|C|F|C|Am|Dm|G|F|C|Dm|Am|F|G|C|G',
 tune:"e'2 g' f' e' d'|d'4 b2|c'2 e' d' c' b|a4 c'2|e'2 g' f' e' g'|a'4 e'2|f'2 a' g' f' e'|d'4 g'2|"+
  "a'2 c''2 a'2|g'3 e' c'2|f'2 a'2 f'2|e'3 c' a2|a2 c' f' a' c''|b'4 g'2|e'2 g' e' c' e'|d'4 b2",
 low:'C4 E2|G,4 B,2|C4 G,2|F,4 A,2|C4 E2|A,4 C2|D4 F2|G,4 D2|F,4 C2|C4 G,2|D4 A,2|A,4 E2|F,4 A,2|G,4 B,2|C4 E2|G,6',
 win:["C|G|C|F|G|C","e'2 g' f' e' d'|d'4 b2|c'2 e' d' c' e'|f'2 a'2 c''2|b'2 d''2 g'2|c''6"],fail:['Cm|Gm|Fm|Cm',"_e'2 g' f' _e' d'|d'4 _b2|c'2 _a2 f2|g6",'b'],
 blue:'Am|Em7|Am7|Dm7|Am7|Am|Dm|Em7|Dm7|Am7|Dm|Am|Dm7|Em7|Am7|Em7'},
// Pairs' last: two candles and a long night. Slow, in the minor, a piano tolling and a heart under it; crowned, it is epic to the end, and the ending lets go
// in the major. Oboe, harp, cello, double bass
{id:'candles',name:"Two Candles",line:'n r n p',m:8,beat:2,bpm:76,key:5,groove:'vigil',epic:1,
 cast:{p:[68,92,72],n:[46,110,72],r:[42,96,58],low:[43,98,43]},vamp:['Am|F|Am|E',"z8|z4 c'2 a2|z8|z4 b2 ^g2"],
 prog:'Am|F|C|G|Am|Dm|E|E|F|G|C|Am|Dm|Am|F|E',
 tune:"e'2 d'2 e'4|c'6 a2|e'2 d'2 g'4|d'6 b2|c'2 e'2 a'4|f'6 d'2|e'4 ^g'2 b'2|e'4 b4|"+
  "a'4 f'2 a'2|g'6 d'2|e'2 g'2 c''4|a'6 e'2|f'2 a'2 d''4|c''6 a'2|a'4 f'2 c'2|b6 ^g2",
 low:'A,4 E4|F,4 C4|C4 G,4|G,4 D4|A,4 C4|D4 A,4|E4 B,4|E4 ^G,4|F,4 A,4|G,4 B,4|C4 E4|A,4 E4|D4 F4|A,4 C4|F,4 A,4|E,8',
 win:["C|Am|F|G|Em|F|G|C","e'2 d'2 g'4|e'6 c'2|a4 c'2 f'2|g'6 d'2|e'4 g'2 b'2|a'4 c''2 a'2|g'4 e'2 d'2|c'8"],fail:['Cm|Ab|Fm|Cm',"_e'2 d'2 g'4|_e'6 c'2|_a4 f4|g8",'r'],
 blue:'Am7|Dm7|Am7|Em7|Am|Dm7|E|E|Dm7|Em7|Am7|Am|Dm|Am7|Dm7|E'}
];
