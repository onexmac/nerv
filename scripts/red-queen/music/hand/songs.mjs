// Songs written by hand, whole: every tune, chord and second voice below is on the page as it is played. Nothing here is made up
// by a rule and nothing listens to the game (Marcos, 25 Dec: "Still creepy. Can we make the songs without the engine").
// A line: bars between |, notes as name + beats, "c5 1.5" is written c5*1.5 (no * is one beat), r is a rest, 4 is the middle octave.
// Chords: [low note, the notes above it], a bar of them at a time; "strum" says on which beats each is played.
export const SONGS=[
{id:'hometown',name:'Hometown',about:'Out the front door on a clear morning.',bpm:104,beats:4,
 // F, sunny: flute, then clarinet a sixth under it the second time; light piano, a round bass, a glint of bells in the middle
 form:['A1','A2','B','A3'],
 chords:{F:['f2','a3 c4 f4'],Fa:['a2','a3 c4 f4'],Bb:['a#2','a#3 d4 f4'],Dm:['d2','a3 d4 f4'],Gm:['g2','a#3 d4 g4'],C:['c2','a#3 c4 e4'],Am:['a2','a3 c4 e4']},
 bars:{A1:'F|Bb|Fa Dm|Gm C|F|Bb C|Am Dm|Gm C',A2:'F|Bb|Fa Dm|Gm C|F|Bb C|Am Dm|C F',A3:'F|Bb|Fa Dm|Gm C|F|Bb C|Am Dm|C F',B:'Bb|Am|Gm C|F|Bb|Am Dm|Gm|C'},
 lines:{
  tune:{A1:'c5 f5 g5*.5 a5 g5*.5|f5*1.5 d5*.5 d5 f5|c5 f5 a5 c6|a#5 a5*.5 g5*.5 g5*2|c5 f5 g5*.5 a5 g5*.5|f5 d6 c6 a#5|a5*1.5 g5*.5 f5 a5|g5 a#5*.5 a5*.5 g5 e5',
   A2:'c5 f5 g5*.5 a5 g5*.5|f5*1.5 d5*.5 d5 f5|c5 f5 a5 c6|a#5 a5*.5 g5*.5 g5*2|c5 f5 g5*.5 a5 g5*.5|f5 d6 c6 a#5|a5*1.5 g5*.5 f5 a5|g5*.5 a5*.5 g5*.5 e5*.5 f5*2',A3:'=A2',
   B:'d6*1.5 c6*.5 a#5 d6|c6*1.5 a5*.5 a5*2|a#5 a5*.5 a#5*.5 c6 g5|a5*3 r|d6*1.5 c6*.5 a#5 d6|c6 e6*.5 c6*.5 a5 f5|g5 a5*.5 a#5*.5 d6 a#5|c6*2 a#5*.5 g5*.5 e5*.5 d5*.5'},
  second:{A2:'a4 c5 a#4*.5 c5 a#4*.5|d5*1.5 a#4*.5 a#4 d5|a4 c5 f5 a5|g5 f5*.5 d5*.5 e5*2|a4 c5 a#4*.5 c5 a#4*.5|d5 f5 e5 g5|c5*1.5 c5*.5 a4 d5|c5*1 a#4*1 a4*2',A3:'=A2',B:'f5*4|e5*4|d5*2 e5*2|c5*3 r|f5*4|e5*2 d5*2|d5*4|e5*2 c5*2'},
  bells:{B:'a#5*.5 d6*.5 f6*3|r*4|r*4|r c6*.5 f6*.5 a6*2|a#5*.5 d6*.5 f6*3|r*4|r*4|r*4',A3:'r*4|r*4|r*4|r*4|r*4|r*4|r*4|r*2 f6*2'}},
 band:{tune:[73,92,0],second:[71,66,-.35],bells:[9,50,.4],keys:[0,60,.2],bass:[32,78,0]},strum:{bass:[0,2],keys:[1,1.5,3]},drums:{shaker:'0.5 1.5 2.5 3.5',brush:'1 3'},from:{bass:'A1',drums:'A2'}},

{id:'harbour',name:'Harbour Breeze',about:'An island, a dock, washing on the line.',bpm:116,beats:4,
 // D, a lilt: ocarina, an accordion takes the middle, guitar strummed under them, marimba joins at the end
 form:['A','A','B','A2'],
 chords:{D:['d3','f#3 a3 d4'],Df:['f#2','a3 d4 f#4'],G:['g2','g3 b3 d4'],A:['a2','a3 c#4 e4'],Bm:['b2','f#3 b3 d4'],Em:['e3','g3 b3 e4']},
 bars:{A:'D|D|G|A|D|Bm|G A|D',A2:'D|D|G|A|D|Bm|G A|D',B:'G|D|Em|A|G|Df Bm|Em A|D'},
 lines:{
  tune:{A:'a4*.5 d5*.5 e5*.5 f#5 e5*.5 d5|f#5*.5 a5 f#5*.5 a5*2|b5 a5*.5 g5*.5 b5*.5 a5*.5 g5|a5 e5*.5 f#5*.5 e5*2|a4*.5 d5*.5 e5*.5 f#5 e5*.5 d5|f#5*.5 b5 a5*.5 f#5*2|g5 f#5*.5 e5*.5 c#5*.5 d5*.5 e5|d5*3 r',A2:'=A'},
  second:{B:'b5*1.5 a5*.5 b5 d6|a5*1.5 f#5*.5 a5*2|g5 f#5*.5 g5*.5 b5 g5|a5*1.5 g5*.5 e5*2|b5*1.5 a5*.5 b5 d6|a5 d6 b5 f#5|g5 b5*.5 g5*.5 e5 c#5|d5*3 r',A2:'f#4*2 a4*2|d5*4|d5*4|c#5*4|f#4*2 a4*2|d5*4|b4*2 a4*2|f#4*3 r'},
  bells:{A2:'f#4*.5 f#4*.5 a4*.5 a4 a4*.5 f#4|d5*.5 f#5 d5*.5 f#5*2|g5 f#5*.5 d5*.5 g5*.5 f#5*.5 d5|e5 c#5*.5 e5*.5 c#5*2|f#4*.5 f#4*.5 a4*.5 a4 a4*.5 f#4|d5*.5 f#5 f#5*.5 d5*2|d5 d5*.5 b4*.5 a4*.5 a4*.5 c#5|a4*3 r'}},
 band:{tune:[79,88,0],second:[21,74,-.2],bells:[12,72,.35],keys:[24,66,.25],bass:[32,70,0]},strum:{bass:[0,2],keys:[0,1,1.5,2.5,3,3.5]},drums:{tamb:'1 3',shaker:'0 0.5 1 1.5 2 2.5 3 3.5'},from:{bass:'A',drums:'A'}},

{id:'kitchen',name:"Grandma's Kitchen",about:'Soup on, rain outside, nowhere to be.',bpm:92,beats:3,
 // C, a slow waltz: the piano alone, then a clarinet
 form:['A1','A2','B','A2'],
 chords:{C:['c3','g3 c4 e4'],Ce:['e3','g3 c4'],Em:['e3','g3 b3'],F:['f2','a3 c4 f4'],Dm:['d3','a3 c4 f4'],G:['g2','g3 b3 f4'],Am:['a2','a3 c4 e4']},
 bars:{A1:'C|Em|F|Ce|Dm|G|C|G',A2:'C|Em|F|Ce|Dm|G|C|C',B:'F|C|Dm|G|Em|Am|Dm|G'},
 lines:{
  tune:{A1:'e5*2 g5|g5*2 e5|a5*1.5 g5*.5 f5|e5*2 c5|d5 e5 f5|a5 g5 d5|e5*3|d5 e5*.5 f5*.5 d5'},
  second:{A2:'e5*2 g5|g5*2 e5|a5*1.5 g5*.5 f5|e5*2 c5|d5 e5 f5|g5 f5 b4|c5*3|c5*2 r',B:'c6*2 a5|g5*2 e5|f5 g5 a5|b5*2 g5|b5*2 g5|a5 c6 a5|f5 a5 f5|g5*2 f5'},
  bells:{B:'a5*3|e5*3|r*3|r*3|r*3|r*3|d5*3|b4*3',A2:'r*3|r*3|r*3|r*3|r*3|r*3|r e5*.5 g5*.5 c6*1|e6*3'}},
 band:{tune:[0,78,.1],second:[71,80,-.15],bells:[8,46,.4],keys:[0,50,.15],bass:[0,58,.05]},strum:{bass:[0],keys:[1,2]},drums:{},from:{bass:'A1'}},

{id:'sister',name:'Little Sister',about:'Somebody small has taken your hat.',bpm:120,beats:4,
 // G, a skip: recorder and bells together, a bassoon walking under them, a clarinet in the middle
 form:['A1','A2','B','A2'],
 chords:{G:['g2','b3 d4 g4'],Gb:['b2','b3 d4 g4'],C:['c3','c4 e4 g4'],Am:['a2','a3 c4 e4'],D:['d3','a3 c4 f#4']},
 bars:{A1:'G|G|C|G|Am|D|G|D',A2:'G|G|C|G|Am|D|G D|G',B:'C|G|Am|D|C|Gb|Am|D'},
 lines:{
  tune:{A1:'d5*.5 d5*.5 g5 a5*.5 b5*.5 g5|b5*.5 b5*.5 d6 b5*2|c6*.5 c6*.5 b5*.5 a5*.5 g5 e5|d5 g5 b5*2|c6*.5 c6*.5 b5*.5 a5*.5 e5 a5|a5*.5 b5*.5 c6*.5 a5*.5 f#5*2|d5*.5 d5*.5 g5 a5*.5 b5*.5 g5|a5 f#5*.5 e5*.5 d5*2',
   A2:'d5*.5 d5*.5 g5 a5*.5 b5*.5 g5|b5*.5 b5*.5 d6 b5*2|c6*.5 c6*.5 b5*.5 a5*.5 g5 e5|d5 g5 b5*2|c6*.5 c6*.5 b5*.5 a5*.5 e5 a5|a5*.5 b5*.5 c6*.5 a5*.5 f#5*2|g5*.5 b5*.5 d6 c6*.5 a5*.5 f#5|g5 g5 g5 r'},
  second:{B:'e5*1.5 g5*.5 c6*2|b5*1.5 a5*.5 g5*2|a5 b5 c6 a5|d6*3 r|c6*1.5 b5*.5 a5 g5|b5*1.5 a5*.5 g5 d5|a5 g5*.5 a5*.5 c6 b5|a5*2 r*2'},
  bells:{A1:'=tune',A2:'=tune'}},
 band:{tune:[74,84,0],second:[71,94,-.15],bells:[9,40,.35],keys:[0,54,.25],bass:[70,70,-.1]},strum:{bass:[0,2],keys:[1,3]},drums:{wood:'0 2',shaker:'1 1.5 3 3.5'},from:{bass:'A1',drums:'A2'}},
];
