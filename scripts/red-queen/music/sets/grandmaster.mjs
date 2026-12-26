// Grandmaster: the old concert hall after hours. Twenty songs, one for each puzzle, the last for the last. The grand piano signs every song, and
// sits in most of the bands. Mi, sol, do, ti, sol.
export default [
// nobody in the seats: one piano, a hand going up and coming down; french horn, harp, cello, double bass
{id:'hall',name:"The Empty Hall",line:'r n p',m:8,beat:2,bpm:84,key:0,groove:'rain',band:{fl:[71,46,-.3]},
 cast:{p:[60,90,64],n:[46,104,72],r:[42,92,58],low:[43,90,44]},vamp:['C6|F6|C6|G',"z8|z4 a2 c'2|z8|z4 b2 d'2"],
 prog:'C6|Em7|Am7|G|F6|C6|Dm7|G|Am7|Em7|F6|C6|Dm7|G|C6|G',
 tune:"c'4 e'2 g'2|b'6 g'2|a'4 e'2 c'2|d'6 g2|a4 c'2 f'2|e'6 g'2|f'4 a'2 f'2|d'4 b4|"+
  "c'4 e'2 a'2|g'6 b'2|a'4 f'2 d'2|e'6 c'2|d'4 f'2 a'2|g'4 d'2 b2|c'4 e'2 g'2|d'6 b2",
 low:'C4 G,4|E4 B,4|A,4 E4|G,4 D4|F,4 C4|C4 E4|D4 A,4|G,4 B,4|A,4 C4|E4 G,4|F,4 A,4|C4 G,4|D4 F4|G,4 D4|C4 E4|G,8',
 win:["C|Em|Am|F|G|C","c'4 e'2 g'2|b'4 g'2 e'2|a'4 e'2 c''2|a'4 f'2 a'2|g'2 b'2 d''4|c''8"],fail:['Cm|Gm|Ab|Cm',"c'4 _e'2 g'2|_b'6 g'2|_a'4 _e'2 c'2|g8",'r'],
 blue:'Am7|Em7|Am7|Em7|Dm7|Am7|Dm7|Em7|Am7|Em7|Dm7|Am7|Dm7|Em7|Am7|Em7'},
// the tuner at work, the same note again and again, then its fifth: a piano ticking, a celesta; oboe, bassoon, double bass
{id:'tuner',name:"The Tuner",line:'b p',m:8,beat:2,bpm:112,key:5,groove:'clock',band:{hpsi:[0,62,.25],xyl:[8,50,-.35],reed2:[70,40,-.25]},
 cast:{p:[68,86,74],b:[70,90,56],low:[43,90,44]},vamp:['C|G|C|G',"z8|z4 g2 c'2|z8|z4 g2 d'2"],
 prog:'C|C|G|G|Am|Am|F|G|C|C|F|F|Dm|G|C|G',
 tune:"g2 g2 c'2 g2|e'2 e'2 g'4|d'2 d'2 g'2 d'2|b2 d'2 g'4|e'2 e'2 a'2 e'2|c''2 a'2 e'4|f'2 f'2 c''2 a'2|g'2 d'2 b4|"+
  "c'2 g'2 c''2 g'2|c''2 g'2 e'4|f'2 c''2 a'2 f'2|a'2 f'2 c'4|d'2 a'2 f'2 d'2|g'2 b'2 d''4|c''2 g'2 e'2 c'2|d'2 g2 b4",
 low:'C4 G,4|C4 E4|G,4 D4|G,4 B,4|A,4 E4|A,4 C4|F,4 A,4|G,4 D4|C4 E4|C4 G,4|F,4 C4|F,4 A,4|D4 F4|G,4 B,4|C4 E4|G,4 D4',
 win:["C|G|Am|F|G|C","g2 g2 c'2 e'2|d'2 d'2 g'2 b'2|e'2 e'2 a'2 c''2|f'2 a'2 c''4|b'2 d''2 g'4|c''8"],fail:['Cm|Gm|Ab|Cm',"g2 g2 c'2 g2|_b2 _b2 d'4|_a2 c'2 _e'4|c'8",'b'],
 blue:'Am|Am7|Em|Em7|Am|Am7|Dm7|Em7|Am7|Am|Dm7|Dm|Dm|Em7|Am7|Em7'},
// dust turning in the one light left on: a piano blinking, a vibraphone; flute, celesta, english horn, cello
{id:'dust',name:"Dust in the Lights",line:'b n p',m:8,beat:2,bpm:92,key:10,groove:'glow',band:{vib:[0,62,.3],kal:[11,60,-.35]},
 cast:{p:[73,86,77],n:[8,104,80],b:[69,84,66],low:[42,90,46]},vamp:['F6|C6|F6|G',"z8|z4 a2 c'2|z8|z4 b2 d'2"],
 prog:'F6|C6|Dm7|Am7|F6|C6|Dm7|G|Em7|Am7|Dm7|G|F6|Em7|Dm7|G',
 tune:"a'4 c''2 a'2|g'6 e'2|f'4 a'2 f'2|e'6 c'2|d'4 f'2 a'2|g'6 c''2|a'4 f'2 d'2|g'4 b'4|"+
  "b'4 g'2 e'2|a'6 c''2|a'4 f'2 a'2|g'6 d'2|a'4 f'2 c'2|g'4 e'2 b2|f'4 d'2 a2|b4 d'2 g'2",
 low:'F,4 C4|C4 G,4|D4 A,4|A,4 E4|F,4 A,4|C4 E4|D4 F4|G,4 D4|E4 B,4|A,4 C4|D4 A,4|G,4 B,4|F,4 C4|E4 G,4|D4 F4|G,8',
 win:["F|C|Dm|G|C","a'4 c''2 a'2|g'4 e'2 g'2|f'4 a'2 d''2|b'2 d''2 g'4|c''8"],fail:['Fm|Cm|Fm|Cm',"_a'4 c''2 _a'2|g'6 _e'2|f'4 _a'2 f'2|g'8",'b'],
 blue:'Dm7|Am7|Dm7|Am7|Dm7|Am7|Dm7|Em7|Em7|Am7|Dm7|Em7|Dm7|Em7|Dm7|Em7'},
// row on row of red velvet, the seats tipped up: a waltz at the piano, a harp; english horn, harp, french horn, bassoon
{id:'velvet',name:"Velvet Seats",line:'r n p',m:6,beat:2,bpm:100,key:8,groove:'waltz',
 cast:{p:[69,86,70],n:[46,106,72],r:[60,92,60],low:[70,84,50]},vamp:['C|F|C|G',"z6|z2 f'2 a'2|z6|z2 d'2 g'2"],
 prog:'C|Em|F|G|C|Em|Am|G|F|G|Em|Am|Dm|G|C|G',
 tune:"e'4 g'2|b'3 a' g'2|a'4 f'2|g'3 f' d'2|e'4 c''2|b'4 g'2|a'3 g' e'2|d'4 b2|"+
  "c'2 f'2 a'2|b2 d'2 g'2|g'4 e'2|c''3 b' a'2|f'4 d'2|b'3 a' g'2|e'2 g'2 c''2|d'4 g2",
 low:'C4 G,2|E4 B,2|F,4 A,2|G,4 D2|C4 E2|E4 G,2|A,4 E2|G,4 B,2|F,4 C2|G,4 D2|E4 B,2|A,4 C2|D4 A,2|G,4 B,2|C4 E2|G,6',
 win:["C|Em|F|G|C|C","e'4 g'2|b'3 a' g'2|a'4 c''2|b'2 d''2 g'2|c''4 g'2|c''6"],fail:['Cm|Gm|Fm|Cm',"_e'4 g'2|_b'3 _a' g'2|f'4 _a2|g6",'r'],
 blue:'Am|Em7|Dm7|Em7|Am7|Em|Am|Em7|Dm7|Em7|Em|Am|Dm|Em7|Am7|Em7'},
// one cellist who has not gone home: the piano rocking under her, six in a bar; cello, harp, clarinet, double bass
{id:'cellist',name:"The Cellist Stays Late",line:'b n p',m:6,beat:3,bpm:58,key:2,groove:'lull',
 cast:{p:[42,96,60],n:[46,104,72],b:[71,84,66],low:[43,90,43]},vamp:['C|F|C|G',"z6|z3 c'2 a|z6|z3 b2 d'"],
 prog:'C|Am|F|G|C|Am|Dm|G|F|Em|Am|F|C|Am|Dm|G',
 tune:"c'3 e'2 g'|a'3 e'3|f'3 a'2 f'|d'3 b3|c'3 e'2 c''|c''3 a'3|d'3 f'2 a'|g'3 d'3|"+
  "a'3 c''2 a'|g'3 b'3|a'3 e'2 c'|f'3 c'3|e'3 g'2 e'|c'3 a3|d'3 f'2 d'|b3 d'2 g'",
 low:'C3 G,3|A,3 E3|F,3 C3|G,3 D3|C3 E3|A,3 C3|D3 A,3|G,3 B,3|F,3 A,3|E3 B,3|A,3 E3|F,3 C3|C3 G,3|A,3 E3|D3 F3|G,6',
 win:["C|Am|F|G|C|C","c'3 e'2 g'|a'3 e'2 c''|a'3 f'2 a'|g'3 b'2 d''|c''3 g'2 e'|c''6"],fail:['Cm|Ab|Fm|Cm',"c'3 _e'2 g'|_a'3 _e'3|f'3 _a2 c'|g6",'p'],
 blue:'Am7|Am|Dm7|Em7|Am7|Am|Dm|Em7|Dm7|Em|Am|Dm7|Am7|Am|Dm|Em7'},
// reading the programme under the foyer lamp: a swing at the piano, a walking bass; soprano sax, piano, clarinet, double bass
{id:'notes',name:"Programme Notes",line:'b n p',m:8,beat:2,bpm:96,key:5,groove:'swing',swing:1,band:{keys:[0,62,.15]},
 cast:{p:[64,80,74],n:[0,100,72],b:[71,86,64],low:[43,90,44]},vamp:['C6|F6|C6|G7',"z8|z4 a2 c'2|z8|z4 b2 d'2"],
 prog:'C6|C6|F6|F6|C6|Am7|Dm7|G7|C6|C6|F6|Dm7|Em7|Am7|Dm7|G7',
 tune:"e'2 g'2 a'2 g'2|e'6 c'2|f'2 a'2 c''2 a'2|f'6 d'2|e'2 g'2 a'2 c''2|a'4 g'2 e'2|f'2 d'2 a2 c'2|d'6 b2|"+
  "c''2 a'2 g'2 e'2|g'6 e'2|a'2 f'2 d'2 f'2|a'6 f'2|g'2 b'2 g'2 e'2|a'4 e'2 c'2|d'2 f'2 a'2 c''2|b'4 g'2 d'2",
 low:'C4 G,4|C4 E4|F,4 A,4|F,4 C4|C4 E4|A,4 E4|D4 F4|G,4 B,4|C4 G,4|E4 C4|F,4 A,4|D4 A,4|E4 B,4|A,4 C4|D4 F4|G,8',
 win:["C|F|C|G|C","e'2 g'2 a'2 g'2|f'2 a'2 c''2 a'2|g'2 c''2 e''2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Fm|Gm|Cm',"_e'2 g'2 _a'2 g'2|f'2 _a'2 c''4|d'2 _b2 g4|c'8",'b'],
 blue:'Am7|Am7|Dm7|Dm7|Am7|Am7|Dm7|Em7|Am7|Am7|Dm7|Dm7|Em7|Am7|Dm7|Em7'},
// scales from the rehearsal room, up and down and up: a piano skipping, plucked bass; piccolo, xylophone, bassoon, tuba
{id:'rehearsal',name:"Rehearsal Room",line:'n b p',m:8,beat:2,bpm:104,key:2,groove:'bounce',band:{mar:[0,78,.35],brass:[60,46,-.2],tpt:[73,54,-.25]},
 cast:{p:[72,84,79],n:[13,100,78],b:[70,92,56],low:[58,84,42]},vamp:['C|F|C|G',"z8|z4 e'2 g'2|z8|z4 d'2 b2"],
 prog:'C|G|C|F|C|G|Am|G|F|C|Dm|G|C|F|G|C',
 tune:"c' d' e' f' g'2 e'2|g' a' b' a' g'2 d'2|e' f' g' a' g'2 e'2|f' g' a' g' f'2 c'2|c' d' e' f' g'2 c''2|b' a' g' a' b'2 g'2|a' g' e' g' a'2 e'2|d'4 g'4|"+
  "a' g' f' g' a'2 c''2|g' f' e' f' g'2 e'2|f' e' d' e' f'2 a'2|g'4 b'4|c'' b' a' g' e'2 g'2|a' g' f' e' f'2 a'2|g' a' b' d'' b'2 g'2|c''4 g'2 e'2",
 low:'C4 E4|G,4 B,4|C4 G,4|F,4 A,4|C4 E4|G,4 D4|A,4 E4|G,4 B,4|F,4 C4|C4 G,4|D4 A,4|G,4 D4|C4 E4|F,4 A,4|G,4 B,4|C4 G,4',
 win:["C|G|C|F|G|C","c' d' e' f' g'2 e'2|g' a' b' a' g'2 b'2|e' f' g' a' g'2 c''2|a' g' f' g' a'2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Gm|Fm|Cm',"c' d' _e' f' g'2 _e'2|d'2 _b2 g4|c'2 _a2 f4|g8",'b'],
 blue:'Am7|Em7|Am|Dm7|Am7|Em7|Am|Em7|Dm7|Am7|Dm|Em7|Am7|Dm7|Em7|Am7'},
// the metronome somebody forgot to stop, five to a bar: a piano that limps and likes it; vibraphone, celesta, clarinet, double bass
{id:'metronome',name:"Metronome",line:'b n p',m:10,beat:2,bpm:104,key:7,groove:'five',band:{vib:[73,44,.35]},
 cast:{p:[11,100,76],n:[8,104,80],b:[71,86,64],low:[43,90,44]},vamp:['Am7|Dm7|G|C6',"z10|z6 f'2 a'2|z10|z6 e'2 g'2"],
 prog:'Am7|Dm7|G|C6|Am7|Dm7|G|C6|F6|Em7|Dm7|C6|F6|Em7|Dm7|G',
 tune:"a2 c'2 e'2 c'4|d'6 f'2 a'2|g'2 d'2 b2 d'4|e'6 g'2 e'2|a'2 e'2 c'2 e'4|f'6 a'2 f'2|g'2 b'2 d''2 b'4|c''6 g'2 e'2|"+
  "a'2 f'2 c'2 f'4|g'6 e'2 b2|f'2 d'2 a2 d'4|e'6 c'2 g2|a2 c'2 f'2 a'4|g'6 b'2 g'2|f'2 a'2 f'2 d'4|d'6 b2 g2",
 low:'A,6 E4|D6 A,4|G,6 D4|C6 G,4|A,6 C4|D6 F4|G,6 B,4|C6 E4|F,6 A,4|E6 B,4|D6 A,4|C6 G,4|F,6 C4|E6 G,4|D6 F4|G,10',
 win:["C|Am|F|G|C","c'2 e'2 g'2 e'4|a'6 e'2 c''2|a'2 f'2 a'2 c''4|b'6 d''2 g'2|c''10"],fail:['Cm|Fm|Gm|Cm',"c'2 _e'2 g'2 _e'4|f'6 _a'2 f'2|d'2 _b2 g2 _b4|c'10",'b'],
 blue:'Am7|Dm7|Em7|Am7|Am7|Dm7|Em7|Am7|Dm7|Em7|Dm7|Am7|Dm7|Em7|Dm7|Em7'},
// the caretaker with his broom, alone on the stage and waltzing a little: a piano after the beat, a harp running round; someone whistling, celesta, bassoon, tuba
{id:'caretaker',name:"Caretaker's Waltz",line:'n b p',m:6,beat:2,bpm:116,key:0,groove:'carousel',band:{acc:[0,58,.3]},
 cast:{p:[78,86,74],n:[8,104,80],b:[70,90,58],low:[58,84,44]},vamp:['C|F|C|G',"z6|z2 a2 c'2|z6|z2 g2 b2"],
 prog:'C|C|G|G|Dm|G|C|C|F|F|C|Am|Dm|G|C|G',
 tune:"g2 c'2 e'2|g'4 e'2|g'2 d'2 b2|d'4 g2|a2 d'2 f'2|g'4 b'2|c''3 b' a' g'|e'4 c'2|"+
  "f'2 a'2 c''2|a'4 f'2|e'2 g'2 c''2|a'4 e'2|f'3 e' d' f'|g'4 d'2|e'2 c'2 g2|b2 d'2 g'2",
 low:'C4 G,2|C4 E2|G,4 B,2|G,4 D2|D4 A,2|G,4 B,2|C4 E2|C4 G,2|F,4 A,2|F,4 C2|C4 E2|A,4 C2|D4 F2|G,4 D2|C4 G,2|G,6',
 win:["C|G|Dm|G|C|C","g2 c'2 e'2|g'2 d'2 b'2|a'2 d''2 a'2|b'2 d''2 g'2|c''4 g'2|c''6"],fail:['Cm|Gm|Fm|Cm',"g2 c'2 _e'2|g'4 d'2|f'2 c'2 _a2|g6",'b'],
 blue:'Am|Am7|Em|Em7|Dm|Em7|Am7|Am|Dm7|Dm|Am7|Am|Dm|Em7|Am7|Em7'},
// out by the stage door with the cases, waiting for the rain to stop: a piano's boom and chick; trumpet, electric piano, trombone, double bass
{id:'stagedoor',name:"Stage Door",line:'r n p',m:8,beat:2,bpm:104,key:10,groove:'shuffle',band:{toy:[0,74,.25]},
 cast:{p:[56,78,72],n:[4,100,72],r:[57,84,58],low:[43,90,44]},vamp:['C|Am|F|G',"z8|z4 c'2 e'2|z8|z4 b2 d'2"],
 prog:'C|Am|F|G|C|Am|F|G|Em|Am|F|C|Dm|G|C|G',
 tune:"e'4 c'2 e'2|a'4 e'4|f'2 a'2 c''2 a'2|g'6 d'2|e'4 g'2 c''2|a'4 c''2 a'2|f'2 a'2 f'2 c'2|d'4 b2 g2|"+
  "g'4 b'2 g'2|e'4 a'4|c''2 a'2 f'2 a'2|g'6 e'2|f'4 d'2 f'2|b'4 g'2 d'2|e'2 g'2 c''2 g'2|d'6 b2",
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 D4|C4 E4|A,4 C4|F,4 A,4|G,4 B,4|E4 B,4|A,4 E4|F,4 A,4|C4 G,4|D4 F4|G,4 D4|C4 E4|G,8',
 win:["C|Am|F|G|C","e'4 c'2 e'2|a'4 e'2 c''2|f'2 a'2 c''2 a'2|g'2 b'2 d''4|c''8"],fail:['Cm|Ab|Fm|Cm',"_e'4 c'2 _e'2|_a'4 _e'4|f'2 _a'2 c''4|g'8",'r'],
 blue:'Am7|Am|Dm7|Em7|Am7|Am|Dm7|Em7|Em|Am|Dm7|Am7|Dm|Em7|Am7|Em7'},
// forty years of posters in the corridor: a habanera at the piano, a bass that leans; accordion, guitar, cello, double bass
{id:'posters',name:"Old Posters",line:'r n p',m:8,beat:2,bpm:92,key:0,groove:'haba',band:{gtr:[0,66,.3]},
 cast:{p:[21,84,74],n:[24,110,66],r:[42,92,58],low:[43,90,44]},vamp:['C|Dm|C|G',"z8|z4 f'2 a'2|z8|z4 g'2 d'2"],
 prog:'C|C|Dm|G|C|C|Dm|G|Am|Em|F|C|Dm|G|C|G',
 tune:"g'3 e' c'2 e'2|g'4 c''4|a'3 f' d'2 f'2|b'4 g'4|c''3 g' e'2 g'2|e'4 c'4|d'3 f' a'2 f'2|g'4 d'4|"+
  "a'3 e' c'2 e'2|g'4 b'4|a'3 f' c'2 f'2|e'4 g'4|f'3 d' a2 d'2|b2 d'2 g'4|e'3 g' c''2 g'2|d'4 b4",
 low:'C4 G,4|C4 E4|D4 A,4|G,4 D4|C4 E4|C4 G,4|D4 F4|G,4 B,4|A,4 E4|E4 B,4|F,4 A,4|C4 G,4|D4 A,4|G,4 D4|C4 E4|G,4 B,4',
 win:["C|Dm|G|C|C","g'3 e' c'2 e'2|a'3 f' d'2 f'2|b'3 g' d''2 b'2|c''2 g'2 e'2 g'2|c''8"],fail:['Cm|Fm|Gm|Cm',"g'3 _e' c'2 _e'2|_a'3 f' c'2 f'2|g'4 d'4|c'8",'r'],
 blue:'Am|Am7|Dm|Em7|Am7|Am|Dm|Em7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7'},
// the harp asleep in its case: a harp going round, coming down the old way, step by step; recorder, french horn, cello
{id:'harpcase',name:"The Harp in its Case",line:'r p',m:6,beat:3,bpm:63,key:5,groove:'mill',
 cast:{p:[74,88,79],r:[60,92,60],low:[42,88,46]},vamp:['C|G|Am|G',"z6|z3 d'2 b|z6|z3 d'2 g'"],
 prog:'C|G|Am|Em|F|C|F|G|C|G|Am|Em|F|C|Dm|G',
 tune:"c''3 g'2 e'|b'3 g'2 d'|a'3 e'2 c'|g'3 e'2 b|f'3 c'2 a|e'3 c'2 g|f'3 a'2 c''|b'3 g'3|"+
  "e'2 g' c''3|d'2 g' b'3|c'2 e' a'3|b2 e' g'3|a2 c' f'3|g2 c' e'3|f'3 a'2 f'|g'3 d'2 b",
 low:'C3 E3|G,3 B,3|A,3 C3|E3 G,3|F,3 A,3|C3 E3|F,3 C3|G,3 D3|C3 G,3|G,3 D3|A,3 E3|E3 B,3|F,3 C3|C3 G,3|D3 A,3|G,6',
 win:["C|G|Am|F|G|C","c''3 g'2 e'|b'3 g'2 d'|a'3 e'2 c''|a'3 f'2 a'|g'2 b' d''3|c''6"],fail:['Cm|Gm|Ab|Cm',"c''3 g'2 _e'|_b'3 g'2 d'|_a'3 _e'2 c'|g'6",'r'],
 blue:'Am7|Em7|Am|Em|Dm7|Am7|Dm7|Em7|Am7|Em7|Am|Em|Dm7|Am7|Dm|Em7'},
// the view from the top balcony, the whole hall below in the dark: a bossa at the piano, a shaker like sand; alto sax, vibraphone, clarinet, double bass
{id:'balcony',name:"From the Balcony",line:'b n p',m:8,beat:2,bpm:96,key:2,groove:'bossa',band:{nyl:[0,66,.25],fl:[65,42,-.3]},
 cast:{p:[65,78,70],n:[11,104,76],b:[71,86,64],low:[43,90,44]},vamp:['C6|Dm7|C6|G',"z8|z4 f'2 a'2|z8|z4 d'2 b2"],
 prog:'C6|Dm7|Em7|Am7|Dm7|G|C6|Am7|F6|Em7|Dm7|G|C6|Am7|Dm7|G',
 tune:"g'4 e'2 g'2|a'6 f'2|b'4 g'2 b'2|c''6 a'2|a'2 f'2 d'2 f'2|g'4 d'2 b2|c'2 e'2 g'2 a'2|g'6 e'2|"+
  "a'4 c''2 a'2|g'6 e'2|f'4 a'2 f'2|d'6 g'2|e'4 g'2 c''2|a'4 e'2 c'2|d'2 f'2 a'2 c''2|b'4 g'2 d'2",
 low:'C4 G,4|D4 A,4|E4 B,4|A,4 E4|D4 F4|G,4 B,4|C4 E4|A,4 C4|F,4 A,4|E4 G,4|D4 A,4|G,4 D4|C4 G,4|A,4 E4|D4 F4|G,8',
 win:["C|Dm|Em|F|G|C","g'4 e'2 g'2|a'4 f'2 a'2|b'4 g'2 b'2|c''4 a'2 c''2|b'2 d''2 g'4|c''8"],fail:['Cm|Fm|Gm|Cm',"g'4 _e'2 g'2|_a'6 f'2|g'4 d'2 _b2|c'8",'b'],
 blue:'Am7|Dm7|Em7|Am7|Dm7|Em7|Am7|Am7|Dm7|Em7|Dm7|Em7|Am7|Am7|Dm7|Em7'},
// one coat left on its hook, and the ticket for it: a piano after the beat, a tambourine; muted trumpet, marimba, oboe, bassoon
{id:'coats',name:"Coat Check",line:'n b p',m:8,beat:2,bpm:104,key:9,groove:'polka',band:{gtr:[0,66,.3],acc:[71,44,-.35],whis:[72,48,-.3]},
 cast:{p:[59,84,72],n:[12,106,72],b:[68,84,68],low:[70,84,48]},vamp:['C|G|C|G',"z8|z4 e'2 g'2|z8|z4 d'2 g'2"],
 prog:'C|C|G|G|G|G|C|C|F|F|C|Am|Dm|G|C|G',
 tune:"e'2 e'2 g'2 e'2|c'4 g4|d'2 d'2 g'2 d'2|b4 g4|b2 d'2 g'2 b'2|a'2 g'2 d'4|e'2 g'2 c''2 g'2|e'6 c'2|"+
  "f'2 f'2 a'2 f'2|c''4 a'4|g'2 g'2 e'2 c'2|e'4 a'4|f'2 a'2 f'2 d'2|g'2 b'2 d''4|c''2 g'2 e'2 g'2|d'4 b2 d'2",
 low:'C4 G,4|C4 E4|G,4 D4|G,4 B,4|G,4 D4|B,4 G,4|C4 E4|C4 G,4|F,4 A,4|F,4 C4|C4 E4|A,4 C4|D4 F4|G,4 D4|C4 E4|G,4 D4',
 win:["C|G|F|G|C","e'2 e'2 g'2 c''2|d'2 d'2 g'2 b'2|f'2 f'2 a'2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Gm|Fm|Cm',"_e'2 _e'2 g'2 _e'2|d'2 d'2 g'2 d'2|c'4 _a4|g8",'b'],
 blue:'Am|Am7|Em|Em7|Em7|Em|Am7|Am|Dm7|Dm|Am7|Am|Dm|Em7|Am7|Em7'},
// the winds warming up by themselves: a jig taken easy, a harp strummed, a bassoon holding one note; bassoon, oboe, french horn, bassoon
{id:'winds',name:"The Wind Section",line:'b r p',m:6,beat:3,bpm:88,key:7,groove:'jig',band:{strum:[46,66,.3],drone:[70,38,-.35]},
 cast:{p:[70,92,64],b:[68,84,72],r:[60,92,60],low:[58,80,44]},vamp:['C|F|C|G',"z6|z3 a2 c'|z6|z3 b2 d'"],
 prog:'C|C|F|G|C|C|F|G|Am|Em|F|C|Dm|G|C|G',
 tune:"c' e' g' e'2 c'|g'3 e'3|f' a' c'' a'2 f'|g'3 d'3|c' e' g' c''2 g'|e'3 g'3|a' f' c' f'2 a'|g'3 b'3|"+
  "c'' a' e' a'2 c''|b'3 g'3|a' f' c' a'2 f'|g'3 e'3|d' f' a' f'2 d'|b d' g' b'3|c'' g' e' g'2 e'|d'3 b3",
 low:'C3 G,3|C3 E3|F,3 C3|G,3 D3|C3 E3|C3 G,3|F,3 A,3|G,3 B,3|A,3 E3|E3 B,3|F,3 C3|C3 G,3|D3 A,3|G,3 D3|C3 E3|G,6',
 win:["C|F|G|C|C","c' e' g' e'2 c''|a' c'' a' f'2 a'|b' d'' b' g'2 b'|c''3 g'2 e'|c''6"],fail:['Cm|Fm|Gm|Cm',"c' _e' g' _e'2 c'|f' _a' f' c'3|d'3 _b3|c'6",'b'],
 blue:'Am|Am7|Dm7|Em7|Am7|Am|Dm7|Em7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7'},
// the bar in the interval, long since closed: a piano picked thumb and fingers; trombone, vibraphone, clarinet, cello
{id:'interval',name:"Intermission",line:'b n p',m:8,beat:2,bpm:96,key:3,groove:'folk',band:{pick:[0,76,.25],acc:[60,34,-.35]},
 cast:{p:[57,84,62],n:[11,104,76],b:[71,86,66],low:[42,92,46]},vamp:['C|F|C|G',"z8|z4 c'2 f'2|z8|z4 b2 d'2"],
 prog:'C|Em|F|C|F|C|Dm|G|C|Em|F|C|Am|Dm|G|C',
 tune:"c'4 e'2 g'2|g'6 e'2|a'4 f'2 a'2|g'6 e'2|f'2 a'2 c''2 a'2|g'4 e'2 c'2|d'2 f'2 a'2 f'2|g'6 d'2|"+
  "e'4 g'2 c''2|b'6 g'2|a'4 c''2 a'2|g'4 e'4|a'2 e'2 c'2 e'2|f'4 d'2 a2|b2 d'2 g'2 b'2|c''6 g'2",
 low:'C4 G,4|E4 B,4|F,4 C4|C4 E4|F,4 A,4|C4 G,4|D4 A,4|G,4 B,4|C4 E4|E4 G,4|F,4 A,4|C4 G,4|A,4 E4|D4 F4|G,4 D4|C4 E4',
 win:["C|Em|F|G|C","c'4 e'2 g'2|g'4 e'2 b'2|a'4 f'2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Gm|Fm|Cm',"c'4 _e'2 g'2|g'6 d'2|_a'4 f'2 c'2|g8",'b'],
 blue:'Am7|Em7|Dm7|Am7|Dm7|Am7|Dm|Em7|Am7|Em7|Dm7|Am7|Am|Dm|Em7|Am7'},
// a score left open on the stand, the page not turned: a piano for a music box, three in a bar; clarinet, harp, english horn, cello
{id:'score',name:"The Score Left Open",line:'b n p',m:6,beat:2,bpm:96,key:10,groove:'box',band:{box:[0,64,.25],cl:[73,42,-.3]},
 cast:{p:[71,86,72],n:[46,104,72],b:[69,84,66],low:[42,88,48]},vamp:['C|F|C|G',"z6|z2 f'2 a'2|z6|z2 d'2 g'2"],
 prog:'C|Am|Dm|G|C|Am|F|G|Em|Am|Dm|G|F|Em|Dm|G',
 tune:"e'4 g'2|a'2 g'2 e'2|f'4 a'2|g'2 d'2 b2|e'4 c''2|c''2 a'2 e'2|f'4 a'2|g'4 d'2|"+
  "e'2 g'2 b'2|a'4 e'2|d'2 f'2 a'2|g'4 b2|a2 c'2 f'2|e'4 b2|d'2 f'2 a2|b4 d'2",
 low:'C4 E2|A,4 C2|D4 A,2|G,4 B,2|C4 G,2|A,4 E2|F,4 C2|G,4 D2|E4 B,2|A,4 C2|D4 F2|G,4 D2|F,4 A,2|E4 G,2|D4 A,2|G,6',
 win:["C|Am|Dm|G|C|C","e'4 g'2|a'2 g'2 e'2|f'4 a'2|b'2 d''2 g'2|c''4 g'2|c''6"],fail:['Cm|Ab|Fm|Cm',"_e'4 g'2|_a'2 g'2 _e'2|f'4 _a2|g6",'b'],
 blue:'Am7|Am|Dm|Em7|Am7|Am|Dm7|Em7|Em|Am|Dm|Em7|Dm7|Em|Dm|Em7'},
// the pianist come back out to play one more, for the seats: four slow beats of three, the piano singing and a harp turning the chord over; piano, vibraphone, cello, double bass
{id:'encore',name:"Encore for No One",line:'r n p',m:12,beat:3,bpm:76,key:3,groove:'twelve',band:{keys:[46,60,.1]},
 cast:{p:[0,100,72],n:[11,104,76],r:[42,92,58],low:[43,90,44]},vamp:['C|F|C|G',"z12|z6 c'3 f'3|z12|z6 b3 d'3"],
 prog:'C|Em|F|G|Am|Em|F|G|C|Am|Dm|G|F|Em|Dm|G',
 tune:"g3 c'3 e'6|g'6 e'3 b3|a3 c'3 f'6|g'6 d'3 b3|c'3 e'3 a'6|b'6 g'3 e'3|a'3 f'3 c'3 f'3|d'6 g'6|"+
  "e'3 g'3 c''6|a'6 e'3 c'3|f'3 a'3 d''6|b'6 g'3 d'3|a'3 f'3 c'3 a3|b3 e'3 g'6|f'3 d'3 a3 d'3|b6 d'3 g'3",
 low:'C6 G,6|E6 B,6|F,6 C6|G,6 D6|A,6 E6|E6 G,6|F,6 A,6|G,6 B,6|C6 E6|A,6 C6|D6 A,6|G,6 D6|F,6 C6|E6 B,6|D6 F6|G,12',
 win:["C|Em|F|G|C","g3 c'3 e'3 g'3|g'3 b'3 e'6|a'3 c''3 a'6|g'3 b'3 d''6|c''12"],fail:['Cm|Gm|Fm|Cm',"g3 c'3 _e'6|g'6 d'3 _b3|_a3 c'3 f'6|g'12",'r'],
 blue:'Am7|Em7|Dm7|Em7|Am|Em|Dm7|Em7|Am7|Am|Dm|Em7|Dm7|Em|Dm|Em7'},
// the switches thrown one by one, the hall going dark from the back: a piano plucked and slow to answer, a celesta, a skin drum; shakuhachi, kalimba, cello, double bass
{id:'lights',name:"Lights Out",line:'r n p',m:8,beat:2,bpm:92,key:8,groove:'lantern',band:{harp:[0,68,.25],mar:[8,54,-.3],koto:[46,54,-.4]},
 cast:{p:[77,90,76],n:[108,108,78],r:[42,92,58],low:[43,90,44]},vamp:['C|G|Am|G',"z8|z4 b2 d'2|z8|z4 d'2 g'2"],
 prog:'C|G|Am|Em|F|C|Dm|G|Am|Em|F|C|F|C|G|G',
 tune:"c''4 g'2 e'2|b'6 g'2|a'4 e'2 c'2|g'6 e'2|f'4 c'2 a2|e'6 c'2|d'4 f'2 a'2|g'4 d'4|"+
  "a'4 c''2 a'2|e'6 g'2|f'4 a'2 f'2|c'6 e'2|a2 c'2 f'4|g2 c'2 e'4|b2 d'2 g'4|d'6 b2",
 low:'C4 E4|G,4 D4|A,4 C4|E4 B,4|F,4 A,4|C4 G,4|D4 F4|G,4 B,4|A,4 E4|E4 G,4|F,4 C4|C4 E4|F,4 A,4|C4 G,4|G,4 D4|G,8',
 win:["C|G|Am|F|G|C","c''4 g'2 e'2|b'4 g'2 d'2|a'4 e'2 c''2|a'4 f'2 a'2|g'2 b'2 d''4|c''8"],fail:['Cm|Gm|Ab|Cm',"c''4 g'2 _e'2|_b'6 g'2|_a'4 _e'2 c'2|g8",'r'],
 blue:'Am7|Em7|Am|Em|Dm7|Am7|Dm|Em7|Am|Em|Dm7|Am7|Dm7|Am7|Em7|Em'},
// Grandmaster's last, and the game's: the last recital. Slow, in the minor, the grand piano tolling and a heart under it; crowned, it is epic to the end, and
// the ending lets go in the major. Flute, piano, cello, double bass
{id:'recital',name:"The Last Recital",line:'n r n p',m:8,beat:2,bpm:72,key:0,groove:'vigil',epic:1,
 cast:{p:[73,92,77],n:[0,110,72],r:[42,96,58],low:[43,98,43]},vamp:['Am|F|Am|E',"z8|z4 e'2 c'2|z8|z4 e'2 b2"],
 prog:'Am|Em|F|C|Dm|Am|Dm|E|C|G|Am|F|Dm|Am|F|E',
 tune:"c'2 e'2 a'4|g'2 e'6|a2 c'2 f'4|e'6 g'2|d'2 f'2 a'4|a'6 e'2|f'4 a'2 d''2|b'4 ^g'4|"+
  "e'2 g'2 c''4|b'2 g'6|a'4 e'2 a'2|c''6 a'2|d''4 a'2 f'2|e'6 c'2|a4 c'2 f'2|e'4 b4",
 low:'A,4 E4|E4 B,4|F,4 C4|C4 G,4|D4 A,4|A,4 C4|D4 F4|E4 ^G,4|C4 E4|G,4 D4|A,4 E4|F,4 A,4|D4 F4|A,4 E4|F,4 C4|E,8',
 win:["C|G|Am|F|C|F|G|C","e'2 g'2 c''4|b'2 g'6|a'4 e'2 c'2|f'4 a'2 c''2|g'6 e'2|a'4 f'2 a'2|g'4 e'2 d'2|c'8"],fail:['Cm|Gm|Ab|Cm',"_e'2 g'2 c''4|_b'2 g'6|_a'4 _e'2 c'2|g8",'r'],
 blue:'Am|Em7|Dm7|Am7|Dm|Am|Dm7|E|Am7|Em7|Am|Dm7|Dm|Am|Dm7|E'}
];
