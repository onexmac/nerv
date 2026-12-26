// Pressure: the mountain. Up the trail, a cabin, weather coming in, a fire, and the last ridge. A pan flute signs every song. Do, sol, mi, sol, coming down.
export default [
// boots on a path that only goes up: guitar and brushes at a walk, a banjo; harmonica, banjo, trombone, tuba
{id:'trail',name:"Up the Trail",line:'n r p',m:8,beat:2,bpm:104,key:7,groove:'train',band:{nyl:[105,50,-.35],hon:[22,50,-.2]},
 cast:{p:[22,84,74],n:[105,104,66],r:[57,84,58],low:[58,84,42]},vamp:['C|F|C|G',"z8|z4 c'2 a2|z8|z4 d'2 g2"],
 prog:'C|C|G|G|Am|F|C|G|C|C|F|F|C|G|C|G',
 tune:"g2 c'2 e'2 c'2|e'4 g'4|d'2 g'2 b'2 g'2|d'6 b2|c'2 e'2 a'2 e'2|f'4 a'4|g'2 e'2 c'2 e'2|d'6 g2|"+
  "e'3 f' g'2 c''2|g'6 e'2|a'3 g' f'2 a'2|c''6 a'2|g'2 e'2 g'2 c''2|b'4 g'2 d'2|e'2 g'2 e'2 c'2|d'4 b2 g2",
 low:'C4 G,4|C4 E4|G,4 D4|G,4 B,4|A,4 E4|F,4 C4|C4 E4|G,4 B,4|C4 G,4|E4 C4|F,4 A,4|F,4 C4|C4 E4|G,4 D4|C4 G,4|G,4 B,4',
 win:["C|G|Am|F|G|C","g2 c'2 e'2 g'2|d'2 g'2 b'2 d''2|c''2 a'2 e'2 a'2|f'2 a'2 c''4|b'2 g'2 d''4|c''8"],fail:['Cm|Gm|Ab|Cm',"g2 c'2 _e'2 c'2|d'2 g'2 _b2 g2|_a2 c'2 _e'4|c'8",'r'],
 blue:'Am|Am7|Em7|Em|Am|Dm7|Am7|Em7|Am7|Am|Dm7|Dm|Am7|Em7|Am|Em7'},
// a cabin with its chimney going: four slow beats of three, a piano turning the chord over; clarinet, guitar, cello, double bass
{id:'cabin',name:"Cabin Smoke",line:'r n p',m:12,beat:3,bpm:80,key:5,groove:'twelve',
 cast:{p:[71,88,70],n:[24,110,66],r:[42,92,58],low:[43,90,44]},vamp:['C|F|C|G',"z12|z6 a3 c'3|z12|z6 b3 d'3"],
 prog:'C|Am|F|G|C|Em|F|G|Am|F|C|G|F|C|Dm|G',
 tune:"e'3 g'3 e'3 c'3|c'6 a3 c'3|f'3 a'3 f'3 c'3|d'6 b3 g3|e'3 g'3 c''3 g'3|b'6 g'3 e'3|a'3 g'3 f'3 a'3|g'6 d'3 b3|"+
  "c''3 a'3 e'3 a'3|f'6 a'3 c''3|g'3 e'3 c'3 e'3|d'6 b3 d'3|a3 c'3 f'3 a'3|g'6 e'3 c'3|f'3 d'3 a3 d'3|b6 d'3 g3",
 low:'C6 G,6|A,6 E6|F,6 C6|G,6 D6|C6 E6|E6 B,6|F,6 A,6|G,6 B,6|A,6 C6|F,6 A,6|C6 G,6|G,6 D6|F,6 C6|C6 E6|D6 A,6|G,12',
 win:["C|Am|F|G|C","e'3 g'3 e'3 c'3|c'3 e'3 a'6|f'3 a'3 c''3 a'3|g'3 b'3 d''6|c''12"],fail:['Cm|Ab|Fm|Cm',"_e'3 g'3 _e'3 c'3|c'6 _a3 c'3|f3 _a3 c'6|g12",'r'],
 blue:'Am|Am7|Dm7|Em7|Am7|Em|Dm7|Em7|Am|Dm7|Am7|Em7|Dm7|Am7|Dm|Em7'},
// the weather turning, watched from indoors: a harp going up and coming down; english horn, kalimba, bassoon, double bass
{id:'clouds',name:"Clouds Coming In",line:'b n p',m:8,beat:2,bpm:88,key:10,groove:'rain',band:{keys:[46,66,0],fl:[75,48,-.3]},
 cast:{p:[69,84,70],n:[108,108,76],b:[70,88,58],low:[43,90,44]},vamp:['Am7|Dm7|C6|G',"z8|z4 c'2 f'2|z8|z4 b2 d'2"],
 prog:'Am7|Dm7|C6|G|Am7|Dm7|Em7|G|F6|C6|Dm7|Am7|Dm7|G|C6|G',
 tune:"e'4 c'2 e'2|a'6 f'2|g'4 e'2 c'2|d'6 b2|e'4 a'2 c''2|a'6 f'2|g'4 b'2 g'2|d'4 g'4|"+
  "a'4 c''2 a'2|g'6 e'2|f'4 a'2 f'2|e'6 c'2|a4 c'2 f'2|d'4 b2 g2|e'4 g'2 e'2|d'6 b2",
 low:'A,4 E4|F,4 C4|C4 G,4|G,4 D4|A,4 C4|D4 A,4|E4 B,4|G,4 B,4|F,4 A,4|C4 E4|D4 F4|A,4 E4|F,4 C4|G,4 D4|C4 G,4|G,8',
 win:["C|Am|F|G|C","e'4 g'2 c''2|e'4 a'2 c''2|a'4 c''2 a'2|g'2 b'2 d''4|c''8"],fail:['Cm|AbM7|Fm7|Cm',"_e'4 c'2 _e'2|g'6 _e'2|f'4 _a'2 f'2|g'8",'b'],
 blue:'Am7|Dm7|Am7|Em7|Am7|Dm7|Em7|Em7|Dm7|Am7|Dm7|Am7|Dm7|Em7|Am7|Em7'},
// goats on the high pasture, each with its bell: a slip jig taken easy, guitar and a harmonica; ocarina, dulcimer, oboe, bassoon
{id:'goats',name:"Goat Bells",line:'n b p',m:9,beat:3,bpm:84,key:2,groove:'slip',band:{gtr:[24,72,.3],acc:[22,40,-.35],whis:[74,50,-.2]},
 cast:{p:[79,92,79],n:[15,106,74],b:[68,84,68],low:[70,84,48]},vamp:['C|F|C|G',"z9|z6 a2 c'|z9|z6 b2 d'"],
 prog:'C|F|C|G|C|F|G|C|Am|Em|F|C|Dm|G|C|G',
 tune:"e'2 g' e'3 c'3|f'2 a' f'3 c'3|e'2 g' c''3 g'3|d'3 b3 g3|e'2 g' e'3 c'3|a'2 c'' a'3 f'3|g'2 b' d''3 b'3|c''3 g'3 e'3|"+
  "a'2 e' c'3 e'3|g'2 e' b3 e'3|f'2 c' a3 c'3|e'3 g'3 c'3|d'2 f' a'3 f'3|g'2 b' g'3 d'3|e'2 g' e'3 c'3|d'3 g3 b3",
 low:'C3 G,3 C3|F,3 A,3 C3|C3 E3 G,3|G,3 B,3 D3|C3 E3 G,3|F,3 C3 A,3|G,3 D3 B,3|C3 G,3 E3|A,3 C3 E3|E3 B,3 G,3|F,3 A,3 C3|C3 E3 G,3|D3 F,3 A,3|G,3 B,3 D3|C3 G,3 E3|G,3 B,3 D3',
 win:["C|F|C|G|C","e'2 g' e'3 c'3|f'2 a' c''3 a'3|g'2 c'' e''3 c''3|b'2 d'' g'3 b'3|c''9"],fail:['Cm|Fm|Gm|Cm',"_e'2 g' _e'3 c'3|f'2 _a' f'3 c'3|d'3 _b3 g3|c'9",'b'],
 blue:'Am|Dm7|Am7|Em7|Am|Dm7|Em7|Am7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7'},
// the kettle coming to the boil: a celesta ticking, plucked bass, a marimba; someone whistling, clarinet, tuba
{id:'kettle',name:"The Kettle",line:'b p',m:8,beat:2,bpm:120,key:0,groove:'clock',band:{hpsi:[8,62,.25],xyl:[12,54,-.35],reed2:[71,40,-.25]},
 cast:{p:[78,86,84],b:[71,88,62],low:[58,84,42]},vamp:['C|G|C|G',"z8|z4 e'2 g'2|z8|z4 d'2 b2"],
 prog:'C|G|C|G|F|C|Dm|G|C|G|Am|F|C|F|G|C',
 tune:"c'2 e'2 g'2 e'2|d' g' b' g' b'4|c'2 e'2 g'2 c''2|b'4 g'4|a'2 f'2 a'2 c''2|g'4 e'4|f'2 d'2 f'2 a'2|g' b' d'' b' g'4|"+
  "e'2 g'2 c''2 g'2|d''4 b'2 g'2|c''2 a'2 e'2 a'2|f'4 a'4|g'2 e'2 c'2 e'2|f' a' c'' a' c''4|b'2 g'2 d'2 g'2|c'4 e'4",
 low:'C4 E4|G,4 B,4|C4 G,4|G,4 D4|F,4 A,4|C4 G,4|D4 F4|G,4 B,4|C4 E4|G,4 D4|A,4 E4|F,4 C4|C4 E4|F,4 A,4|G,4 D4|C4 G,4',
 win:["C|G|C|F|G|C","c'2 e'2 g'2 e'2|d' g' b' g' b'4|c'2 e'2 g'2 c''2|a'2 f'2 a'2 c''2|b'2 d''2 g'2 b'2|c''8"],fail:['Cm|Gm|Fm|Cm',"c'2 _e'2 g'2 _e'2|d'2 g'2 _b4|c'2 _a2 f4|g8",'b'],
 blue:'Am7|Em7|Am|Em|Dm7|Am7|Dm|Em7|Am7|Em7|Am|Dm7|Am7|Dm7|Em7|Am7'},
// wind in the pines, long breaths: a harp going round and room above it; shakuhachi, french horn, cello
{id:'pines',name:"Pine Wind",line:'r p',m:6,beat:3,bpm:66,key:9,groove:'mill',band:{whis:[75,50,-.3]},
 cast:{p:[77,90,76],r:[60,92,60],low:[42,88,46]},vamp:['C|F|C|G',"z6|z3 c'2 a|z6|z3 d'2 b"],
 prog:'C|Em|F|C|Am|Em|F|G|C|Em|Am|F|Dm|G|C|G',
 tune:"g'3 e'3|g'2 e' b3|a3 c'2 f'|e'3 c'3|a'3 e'3|g'2 e' b3|a3 c'2 a'|g'3 d'3|"+
  "c''3 g'3|b'2 g' e'3|c''2 a' e'3|f'3 a'3|d'2 f' a'3|g'2 b' d''3|c''3 g'2 e'|d'3 b3",
 low:'C3 G,3|E3 B,3|F,3 C3|C3 E3|A,3 E3|E3 G,3|F,3 A,3|G,3 D3|C3 E3|E3 B,3|A,3 C3|F,3 A,3|D3 A,3|G,3 B,3|C3 G,3|G,6',
 win:["C|Em|F|G|C|C","g'3 e'3|g'2 e' b'3|a'3 c''2 a'|g'2 b' d''3|c''3 g'2 e'|c''6"],fail:['Cm|Gm|Fm|Cm',"g'3 _e'3|g'2 d' _b3|_a3 c'2 f'|g'6",'r'],
 blue:'Am|Em7|Dm7|Am7|Am|Em|Dm7|Em7|Am7|Em7|Am|Dm7|Dm|Em7|Am7|Em7'},
// nowhere to go and nothing to do about it: a music box coming down like the flakes, plucked strings, little bells; flute, celesta, french horn, cello
{id:'snowed',name:"Snowed In",line:'n b p',m:8,beat:2,bpm:104,key:3,groove:'snow',band:{cel:[10,60,.3],cl:[68,44,-.35]},
 cast:{p:[73,90,79],n:[8,104,80],b:[60,90,62],low:[42,88,46]},vamp:['C|F|C|G',"z8|z4 a'2 f'2|z8|z4 g'2 d'2"],
 prog:'C|Am|F|G|Em|Am|Dm|G|C|Am|F|C|Dm|Em|F|G',
 tune:"g'4 e'2 c'2|e'4 c'2 a2|c'4 a2 f2|g2 b2 d'4|b'4 g'2 e'2|c''4 a'2 e'2|a'4 f'2 d'2|d'2 g'2 b'4|"+
  "c''4 g'2 e'2|a'4 e'2 c'2|f'4 c'2 a2|g2 c'2 e'4|f'2 a'2 d''4|b'4 g'2 e'2|a'2 f'2 c'2 f'2|g'4 d'2 b2",
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 D4|E4 B,4|A,4 C4|D4 A,4|G,4 B,4|C4 E4|A,4 E4|F,4 A,4|C4 G,4|D4 F4|E4 G,4|F,4 C4|G,8',
 win:["C|Am|F|G|C","g'4 e'2 c'2|e'4 c'2 e'2|f'4 a'2 c''2|b'2 d''2 g'4|c''8"],fail:['Cm|Ab|Fm|Cm',"g'4 _e'2 c'2|_e'4 c'2 _a2|c'4 _a2 f2|g8",'b'],
 blue:'Am7|Am|Dm7|Em7|Em|Am|Dm|Em7|Am7|Am|Dm7|Am7|Dm|Em|Dm7|Em7'},
// the fire going and the dog asleep: a guitar rocking, six in a bar; harmonica, guitar, cello, double bass
{id:'fire',name:"By the Fire",line:'r n p',m:6,beat:3,bpm:60,key:8,groove:'lull',band:{keys:[24,68,.1],ob:[22,44,-.25]},
 cast:{p:[22,84,72],n:[24,110,66],r:[42,92,58],low:[43,90,44]},vamp:['C|F|C|G',"z6|z3 a2 c'|z6|z3 g2 b"],
 prog:'C|F|C|G|Am|F|C|G|F|C|Dm|Am|F|C|G|C',
 tune:"g3 c'2 e'|f'3 c'3|e'3 g'2 e'|d'3 b3|c'3 e'2 a'|a'3 f'3|g'3 e'2 c'|d'3 g3|"+
  "a3 c'2 f'|e'3 g'3|f'3 a'2 f'|e'3 c'3|f'3 c'2 a|g3 c'2 e'|d'3 b2 g|c'3 e'3",
 low:'C3 E3|F,3 A,3|C3 G,3|G,3 D3|A,3 E3|F,3 C3|C3 E3|G,3 B,3|F,3 A,3|C3 G,3|D3 A,3|A,3 C3|F,3 C3|C3 E3|G,3 D3|C6',
 win:["C|F|C|G|C|C","g3 c'2 e'|f'3 a'2 c''|g'3 c''2 e''|d''3 b'2 g'|c''3 g'2 e'|c''6"],fail:['Cm|Fm|Gm|Cm',"g3 c'2 _e'|f'3 c'3|d'3 _b3|c'6",'r'],
 blue:'Am7|Dm7|Am|Em7|Am|Dm7|Am7|Em7|Dm7|Am7|Dm|Am|Dm7|Am7|Em7|Am7'},
// more stars than there is sky for: five notes for the most part, a harp and a kalimba, a skin drum far off; oboe, vibraphone, cello, double bass
{id:'stars',name:"Stars over the Ridge",line:'r n p',m:8,beat:2,bpm:100,key:5,groove:'lantern',band:{mar:[108,56,-.3],koto:[15,54,-.4]},
 cast:{p:[68,86,74],n:[11,104,76],r:[42,92,58],low:[43,90,44]},vamp:['C|Am|C|G',"z8|z4 g'2 e'2|z8|z4 d'2 b2"],
 prog:'C|Am|C|G|Am|Em|F|G|C|Am|F|C|Am|Em|F|G',
 tune:"g4 c'2 e'2|a'6 g'2|e'4 g'2 d'2|d'6 b2|a4 c'2 e'2|g'6 e'2|a'4 c''2 a'2|g'4 d'4|"+
  "e'2 g'2 c''2 d''2|c''6 a'2|a'4 f'2 d'2|e'6 g'2|a'4 e'2 c'2|b6 e'2|a2 c'2 f'2 a'2|g'4 d'2 b2",
 low:'C4 G,4|A,4 E4|C4 E4|G,4 D4|A,4 C4|E4 B,4|F,4 C4|G,4 B,4|C4 G,4|A,4 E4|F,4 A,4|C4 E4|A,4 C4|E4 G,4|F,4 C4|G,8',
 win:["C|Am|F|G|C","g4 c'2 e'2|a'4 g'2 e'2|f'4 a'2 c''2|b'2 d''2 g'4|c''8"],fail:['Cm|Ab|Fm|Cm',"g4 c'2 _e'2|_a'6 g'2|f'4 _a2 c'2|g8",'r'],
 blue:'Am7|Am|Am7|Em7|Am|Em|Dm7|Em7|Am7|Am|Dm7|Am7|Am|Em|Dm7|Em7'},
// Pressure's last: the last ridge before the top. Slow, in the minor, a harp tolling and a heart under it; crowned, it is epic to the end, and the ending
// lets go in the major. English horn, clarinet, french horn, double bass
{id:'ridge',name:"The Last Ridge",line:'b r b p',m:6,beat:2,bpm:76,key:7,groove:'solemn',epic:1,band:{keys:[46,72,.1]},
 cast:{p:[69,92,70],b:[71,86,66],r:[60,98,60],low:[43,98,43]},vamp:['Am|F|Am|E',"z6|z2 e'2 c'2|z6|z2 b2 ^g2"],
 prog:'Am|Em|F|C|Dm|Am|F|E|C|G|Am|F|Dm|Am|F|E',
 tune:"a'2 e'2 c'2|e'4 b2|a'2 f'2 c'2|e'4 g'2|d'2 f'2 a'2|e'4 c'2|f'2 a'2 c''2|b'4 ^g'2|"+
  "c''2 g'2 e'2|g'4 d'2|a'2 e'2 a'2|c''4 a'2|d''2 a'2 f'2|e'4 a'2|a'2 f'2 c'2|e'4 b2",
 low:'A,4 E2|E4 B,2|F,4 C2|C4 G,2|D4 A,2|A,4 C2|F,4 A,2|E4 ^G,2|C4 E2|G,4 D2|A,4 E2|F,4 C2|D4 F2|A,4 E2|F,4 A,2|E,6',
 win:["C|G|F|C|F|G|C|C","c''2 g'2 e'2|g'4 d'2|a'2 f'2 c'2|e'4 g'2|a'4 f'2|g'3 f' d'2|e'4 d'2|c'6"],fail:['Cm|Gm|Ab|Cm',"c''2 g'2 _e'2|g'4 d'2|_a'2 _e'2 c'2|g6",'r'],
 blue:'Am|Em7|Dm7|Am7|Dm|Am|Dm7|E|Am7|Em7|Am|Dm7|Dm|Am|Dm7|E'}
];
