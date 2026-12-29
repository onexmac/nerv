// University: a port town away from home. A nylon guitar signs every song (score.mjs, the sets). Mi, sol, la, sol.
// The format is score.mjs's. band: this song's own players in its groove's chairs, [General MIDI number, how hard, where from left to right].
export default [
// the first morning: a bossa on the ferry over, the town coming up out of the haze; clarinet, vibraphone, cello, double bass
{id:'ferry',name:"First Ferry Over",line:'n r p',m:8,beat:2,bpm:100,key:7,groove:'bossa',
 cast:{p:[71,88,74],n:[11,104,76],r:[42,92,60],low:[43,90,44]},vamp:['C6|Am7|Dm7|G',"z8|z4 e'2 c'2|z8|z4 d'2 b2"],
 prog:'C6|Am7|Dm7|G|C6|Am7|Dm7|G|F6|Em7|Dm7|G|Em7|Am7|Dm7|G',
 tune:"e'3 d' e'2 g'2|e'4 c'2 a2|f'3 e' f'2 a'2|d'4 b2 g2|e'3 d' e'2 b'2|a'4 g'2 e'2|f'2 d'2 a2 c'2|d'4 g2 b2|"+
  "a'3 g' a'2 c''2|b'4 g'2 e'2|a'3 g' f'2 d'2|g'4 d'2 b2|g'3 f' e'2 b2|c'4 e'2 a'2|a'2 f'2 d'2 c'2|d'4 b2 d'2",
 low:'C4 G,4|A,4 E4|D4 A,4|G,4 B,4|C4 E4|A,4 C4|D4 F4|G,4 D4|F,4 A,4|E4 G,4|D4 A,4|G,4 B,4|E4 B,4|A,4 E4|D4 F4|G,8',
 win:["C|Am|Dm|G|C|C","e'3 d' e'2 g'2|e'4 c'2 a2|f'3 e' f'2 a'2|d'2 g'2 b'2 d''2|c''2 g'2 e'2 g'2|c''8"],fail:['Cm|Ab|Fm|Cm',"_e'3 d' _e'2 g'2|_e'4 c'2 _a2|f'3 _e' f'2 _a'2|g'8",'r'],
 blue:'Am7|Am7|Dm7|Em7|Em7|Am7|Dm7|Em7|Dm7|Em7|Dm7|Em7|Em7|Am7|Dm7|Em7'},
// the tram that climbs to the lecture halls: guitar and brushes, a marimba ticking; ocarina, dulcimer, bassoon, tuba
{id:'tram',name:"The Tram Uphill",line:'b n p',m:8,beat:2,bpm:112,key:0,groove:'train',band:{gtr:[24,72,.3],nyl:[12,58,-.35],hon:[4,54,-.2]},
 cast:{p:[79,94,79],n:[15,108,74],b:[70,92,58],low:[58,86,42]},vamp:['C|F|C|G',"z8|z4 a2 c'2|z8|z4 b2 d'2"],
 prog:'C|C|F|C|Am|Dm|G|G|C|C|F|C|Am|Dm|G|C',
 tune:"c'3 d' e'2 g'2|g'4 e'2 c'2|a3 c' f'2 a'2|g'4 e'2 g'2|a'2 g'2 e'2 c'2|d'2 f'2 a'4|g'2 b'2 d''2 b'2|g'4 d'2 b2|"+
  "c'3 e' g'2 c''2|c''4 g'2 e'2|f'3 a' c''2 a'2|g'4 e'2 c'2|a3 c' e'2 a'2|f'4 d'2 f'2|g'2 d'2 b2 d'2|c'4 e'2 g'2",
 low:'C4 E4|G,4 C4|F,4 A,4|C4 G,4|A,4 E4|D4 A,4|G,4 B,4|D4 G,4|C4 E4|G,4 E4|F,4 C4|E4 C4|A,4 C4|D4 F4|G,4 D4|C4 G,4',
 win:["C|C|F|G|C|C","c'3 d' e'2 g'2|c''4 g'2 e'2|a'3 g' f'2 a'2|g'2 b'2 d''4|c''2 g'2 e'2 g'2|c''8"],fail:['Cm|Fm|Gm|Cm',"c'3 d' _e'2 g'2|_a'4 f'2 c'2|d'2 _b2 g4|c'8",'b'],
 blue:'Am7|Am7|Dm7|Am7|Am|Dm|Em7|Em7|Am7|Am7|Dm7|Am7|Am|Dm|Em7|Am7'},
// the reading room in the afternoon: one electric piano, hardly a sound; english horn, harp, clarinet, cello
{id:'library',name:"Library Hours",line:'b n p',m:8,beat:2,bpm:92,key:3,groove:'rain',band:{keys:[4,64,0],fl:[71,48,-.3]},
 cast:{p:[69,82,70],n:[46,104,72],b:[71,84,66],low:[42,90,46]},vamp:['C6|FM7|C6|G',"z8|z4 a2 e'2|z8|z4 b2 d'2"],
 prog:'C6|Am7|FM7|G|Em7|Am7|Dm7|G|FM7|Em7|Dm7|C6|FM7|Em7|Dm7|G',
 tune:"e'6 g'2|e'4 c'4|a4 c'2 e'2|d'6 b2|g'6 b'2|a'4 e'4|f'4 a'2 f'2|d'4 g'4|"+
  "a'6 g'2|g'4 e'4|f'4 d'2 a2|e'6 g2|a4 c'2 e'2|d'4 b4|c'4 a2 f2|g4 b2 d'2",
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 D4|E4 B,4|A,4 C4|D4 A,4|G,4 B,4|F,4 A,4|E4 G,4|D4 F4|C4 E4|F,4 C4|E4 B,4|D4 A,4|G,8',
 win:["C|Am|F|G|C","e'4 g'2 c''2|e'4 c'2 e'2|a2 c'2 f'2 a'2|d'2 g'2 b'2 d''2|c''8"],fail:['Cm|AbM7|Fm7|Cm',"_e'6 g'2|_e'4 c'4|_a4 c'2 _e'2|g8",'b'],
 blue:'Am7|Am7|FM7|Em7|Em7|Am7|Dm7|Em7|Dm7|Em7|Dm7|Am7|FM7|Em7|Dm7|Em7'},
// a table by the water, the boats knocking: a habanera, guitar and a bass that leans; accordion, guitar, trombone, baritone sax
{id:'quay',name:"Cafe on the Quay",line:'r n p',m:8,beat:2,bpm:96,key:2,groove:'haba',
 cast:{p:[21,84,74],n:[24,112,66],r:[57,84,58],low:[67,70,46]},vamp:['C|G|C|G',"z8|z4 e'2 g'2|z8|z4 d'2 b2"],
 prog:'C|C|G|G|Dm|G|C|C|Am|Am|Dm|Dm|F|C|G|C',
 tune:"e'3 e' g'2 e'2|c'3 d' e'4|d'3 d' g'2 d'2|b3 c' d'4|f'3 e' d'2 a2|b2 d'2 g'4|e'3 f' g'2 c''2|g'4 e'2 c'2|"+
  "a'3 a' c''2 a'2|e'3 g' a'4|f'3 f' a'2 f'2|d'3 e' f'4|a'3 g' f'2 a'2|g'3 e' c'2 e'2|d'2 b2 g2 b2|c'4 e'2 g'2",
 low:'C4 G,4|C4 E4|G,4 D4|G,4 B,4|D4 A,4|G,4 D4|C4 E4|C4 G,4|A,4 E4|A,4 C4|D4 F4|D4 A,4|F,4 A,4|C4 G,4|G,4 B,4|C4 E4',
 win:["C|G|Am|F|G|C","e'3 e' g'2 e'2|d'3 d' g'2 b'2|a'3 a' c''2 a'2|f'3 g' a'2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Gm|Fm|Cm',"_e'3 _e' g'2 _e'2|d'3 d' g'2 d'2|c'3 _a f2 _a2|g8",'r'],
 blue:'Am|Am7|Em|Em7|Dm|Em|Am7|Am|Am|Am7|Dm|Dm7|Dm7|Am|Em7|Am7'},
// downhill with no hands: a kalimba skipping, plucked bass; someone whistling, celesta, muted trumpet, trombone
{id:'bike',name:"Bicycle Bell",line:'n b p',m:8,beat:2,bpm:114,key:9,groove:'bounce',band:{mar:[108,84,.35],brass:[60,46,-.2],tpt:[71,56,-.25]},
 cast:{p:[78,90,79],n:[8,106,80],b:[59,84,68],low:[57,80,48]},vamp:['C|F|C|G',"z8|z4 a2 f2|z8|z4 b2 d'2"],
 prog:'C|F|C|G|C|F|G|C|Am|Em|F|C|Dm|G|C|G',
 tune:"g' e' c' e' g'2 c''2|a'2 f'2 c'4|e' g' e' c' e'2 g'2|d'4 b2 g2|g' e' c' e' g'2 c''2|a' c'' a' f' a'4|b'2 g'2 d'2 g'2|e'4 c'4|"+
  "a2 c' e' a'2 e'2|g'2 e'2 b4|a2 c' f' a'2 f'2|g'2 e'2 c'4|d' f' a' f' d'2 f'2|g' b' d'' b' g'4|e'2 g'2 c''2 g'2|d'2 b2 g2 d'2",
 low:'C4 G,4|F,4 C4|C4 E4|G,4 B,4|C4 G,4|F,4 A,4|G,4 D4|C4 E4|A,4 E4|E4 B,4|F,4 C4|C4 G,4|D4 A,4|G,4 B,4|C4 E4|G,4 D4',
 win:["C|F|C|G|C","g' e' c' e' g'2 c''2|a'2 f'2 a'2 c''2|g' e' g' c'' e''2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Fm|Gm|Cm',"g' _e' c' _e' g'2 c''2|_a'2 f'2 c'4|d'2 _b2 g2 _b2|c'8",'b'],
 blue:'Am|Dm7|Am7|Em7|Am|Dm7|Em7|Am7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7'},
// writing home on a Sunday: a waltz on the guitar; oboe, harp, french horn, bassoon
{id:'letters',name:"Letters Home",line:'r n p',m:6,beat:2,bpm:104,key:2,groove:'waltz',band:{keys:[24,66,.12],harp:[46,50,-.35],clar:[73,52,-.3]},
 cast:{p:[68,86,74],n:[46,106,72],r:[60,92,62],low:[70,84,50]},vamp:['C|F|C|G',"z6|z2 c'2 a2|z6|z2 d'2 g2"],
 prog:'C|Am|F|G|C|Am|Dm|G|F|Em|Dm|C|F|C|Dm|G',
 tune:"g4 e'2|e'3 d' c'2|a4 f'2|d'4 b2|g4 g'2|a'3 g' e'2|f'2 d'2 a2|b4 d'2|"+
  "a'4 c''2|b'3 a' g'2|f'4 a'2|g'3 f' e'2|a2 c'2 f'2|e'4 c'2|d'2 f'2 a2|b2 d'2 g2",
 low:'C4 G,2|A,4 E2|F,4 C2|G,4 D2|C4 E2|A,4 C2|D4 A,2|G,4 B,2|F,4 A,2|E4 B,2|D4 F2|C4 G,2|F,4 C2|C4 E2|D4 A,2|G,6',
 win:["C|Am|F|G|C|C","g4 e'2|e'3 d' c'2|a4 f'2|d'2 g'2 b'2|c''4 g'2|c''6"],fail:['Cm|Ab|Fm|Cm',"g4 _e'2|_e'3 d' c'2|_a4 f2|g6",'r'],
 blue:'Am|Am7|Dm7|Em7|Am7|Am|Dm|Em7|Dm7|Em|Dm|Am7|Dm7|Am|Dm|Em7'},
// sheets on every roof and the sea behind them: a calypso gone soft, kalimba and congas; recorder, steel pan, tenor sax, double bass
{id:'roofs',name:"Laundry on the Roofs",line:'n r p',m:8,beat:2,bpm:108,key:5,groove:'calypso',band:{mar:[108,60,-.35],pan:[11,50,-.2],brass:[71,44,-.2]},
 cast:{p:[74,92,79],n:[114,100,72],r:[66,82,60],low:[43,90,44]},vamp:['C|F|C|G',"z8|z4 f'2 a'2|z8|z4 d'2 b2"],
 prog:'C|C|F|G|C|Am|Dm|G|F|F|C|C|Dm|G|C|G',
 tune:"e'2 g' e' c'2 e'2|g'4 e'4|f'2 a' f' c'2 f'2|d'4 b4|e'2 g' e' c''2 g'2|a'4 e'2 c'2|d'2 f' d' a2 d'2|b2 d'2 g'4|"+
  "a'2 c'' a' f'2 a'2|c''4 a'2 f'2|g'2 c'' g' e'2 g'2|e'4 c'4|f'2 a' f' d'2 f'2|g'2 b' g' d'4|e'2 c'2 g2 c'2|d'4 g2 b2",
 low:'C4 G,4|C4 E4|F,4 A,4|G,4 D4|C4 E4|A,4 E4|D4 F4|G,4 B,4|F,4 C4|F,4 A,4|C4 G,4|E4 C4|D4 A,4|G,4 D4|C4 E4|G,4 B,4',
 win:["C|F|C|G|C","e'2 g' e' c'2 e'2|f'2 a' f' c''2 a'2|g'2 c'' g' e''2 c''2|d''2 b'2 g'2 b'2|c''8"],fail:['Cm|Fm|Gm|Cm',"_e'2 g' _e' c'2 _e'2|f'2 _a' f' c'2 f'2|d'4 _b4|g8",'r'],
 blue:'Am|Am7|Dm7|Em7|Am7|Am|Dm|Em7|Dm7|Dm|Am7|Am|Dm|Em7|Am7|Em7'},
// the one window still lit: an electric piano blinking, a harp; shakuhachi, kalimba, clarinet, cello
{id:'lamp',name:"Study Lamp",line:'b n p',m:8,beat:2,bpm:96,key:8,groove:'glow',band:{vib:[4,64,.3],kal:[46,62,-.35],cl:[68,44,.1]},
 cast:{p:[77,90,76],n:[108,110,78],b:[71,88,64],low:[42,90,46]},vamp:['C6|Am7|C6|G',"z8|z4 e'2 g'2|z8|z4 d'2 b2"],
 prog:'C6|Am7|Dm7|G|C6|Em7|F6|G|Am7|Em7|F6|C6|Dm7|Em7|F6|G',
 tune:"g'4 e'2 d'2|e'6 c'2|a4 c'2 d'2|d'6 b2|g'4 a'2 c''2|g'6 e'2|a'4 g'2 f'2|d'4 g'4|"+
  "c''4 a'2 g'2|b'6 g'2|a'4 f'2 c'2|e'6 g'2|f'4 d'2 a2|g4 b2 e'2|a2 c'2 f'2 a'2|g'4 d'2 b2",
 low:'C4 G,4|A,4 E4|D4 A,4|G,4 B,4|C4 E4|E4 B,4|F,4 C4|G,4 D4|A,4 C4|E4 G,4|F,4 A,4|C4 G,4|D4 F4|E4 B,4|F,4 C4|G,8',
 win:["C|Am|F|G|C","g'4 e'2 d'2|e'4 c'2 e'2|a4 c'2 f'2|g'2 b'2 d''4|c''8"],fail:['Cm|AbM7|Fm7|Cm',"g'4 _e'2 d'2|_e'6 c'2|_a4 c'2 _e'2|g8",'b'],
 blue:'Am7|Am7|Dm7|Em7|Am7|Em7|Dm7|Em7|Am7|Em7|Dm7|Am7|Dm7|Em7|Dm7|Em7'},
// three hundred steps from the harbour to the square, five to a bar: a piano that limps and likes it; soprano sax, vibraphone, trombone, double bass
{id:'stairs',name:"The Long Stairs",line:'r n p',m:10,beat:2,bpm:108,key:10,groove:'five',
 cast:{p:[64,80,74],n:[11,104,76],r:[57,84,58],low:[43,92,44]},vamp:['C|F|C|G',"z10|z6 a2 c'2|z10|z6 b2 d'2"],
 prog:'C|Am|F|G|C|Am|Dm|G|F|C|Dm|Am|F|G|C|G',
 tune:"e'4 g'2 e'2 c'2|a4 c'2 e'4|f'4 a'2 f'2 c'2|d'4 b2 g4|e'4 g'2 c''2 g'2|a'4 e'2 c'4|d'4 f'2 a'2 f'2|g'4 d'2 b4|"+
  "a'4 c''2 a'2 f'2|g'4 e'2 c'4|f'4 a'2 f'2 d'2|e'4 c'2 a4|a4 c'2 f'2 a'2|g'4 b'2 d''4|c''4 g'2 e'2 c'2|d'4 g2 b4",
 low:'C6 G,4|A,6 E4|F,6 C4|G,6 D4|C6 E4|A,6 C4|D6 A,4|G,6 B,4|F,6 A,4|C6 G,4|D6 F4|A,6 E4|F,6 C4|G,6 D4|C6 E4|G,6 B,4',
 win:["C|Am|F|G|C","e'4 g'2 e'2 c'2|a4 c'2 e'2 a'2|f'4 a'2 c''2 a'2|g'4 b'2 d''4|c''10"],fail:['Cm|Ab|Fm|Cm',"_e'4 g'2 _e'2 c'2|_a4 c'2 _e'4|f4 _a2 c'4|g10",'r'],
 blue:'Am7|Am|Dm7|Em7|Am7|Am|Dm|Em7|Dm7|Am7|Dm|Am|Dm7|Em7|Am7|Em7'},
// University's last: the night before the last exam. Slow, in the minor, the guitar tolling; crowned, it is epic to the end, and the ending lets go in the major.
// Clarinet, guitar, cello, double bass
{id:'gown',name:"The Night Before",line:'n r n p',m:6,beat:2,bpm:80,key:0,groove:'solemn',epic:1,band:{keys:[24,72,.1]},
 cast:{p:[71,92,72],n:[24,112,66],r:[42,96,58],low:[43,98,43]},vamp:['Am|F|Am|E',"z6|z2 c'2 a2|z6|z2 b2 ^g2"],
 prog:'Am|Dm|G|C|F|Dm|E|E|Am|F|C|G|Dm|Am|F|E',
 tune:"e'2 a'2 c''2|a'4 f'2|d'2 g'2 b'2|g'4 e'2|c'2 f'2 a'2|f'3 e' d'2|e'4 ^g'2|b4 e'2|"+
  "c''4 a'2|a'3 g' f'2|g'4 e'2|d'4 b2|f'2 a'2 d''2|c''4 a'2|a'2 f'2 c'2|e'4 b2",
 low:'A,4 E2|D4 A,2|G,4 B,2|C4 G,2|F,4 C2|D4 F2|E4 B,2|E4 ^G,2|A,4 C2|F,4 A,2|C4 E2|G,4 D2|D4 A,2|A,4 E2|F,4 C2|E,6',
 win:["C|Am|F|C|F|G|C|C","e'2 g'2 a'2|g'4 e'2|c'2 f'2 a'2|g'4 e'2|a'4 f'2|g'3 f' d'2|e'4 d'2|c'6"],fail:['Cm|Fm|Ab|Cm',"g2 c'2 _e'2|c'4 _a2|c'2 _e'2 _a'2|g'6",'r'],
 blue:'Am|Dm7|Em7|Am7|Dm7|Dm|E|E|Am|Dm7|Am7|Em7|Dm|Am|Dm7|E'}
];
