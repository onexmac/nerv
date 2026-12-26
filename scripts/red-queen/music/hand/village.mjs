// Hometown, the whole song (Marcos, 25 Dec: "just like a song where instruments come in and go, sometimes it goes mostly a few
// instruments then the band up ... intentional song but taking some melody elements of pieces entering and leaving").
// Every note is written here, part by part. The pieces are players, each with its own way of moving:
//   pawn, celesta: three small steps up · knight, marimba: a hop, a hop and a leap · bishop, clarinet: one long slide
//   rook, cello: long straight notes · queen, oboe: sings the tune itself · king, horn: two broad notes, seldom
const A='c5 f5 g5*.5 a5 g5*.5|f5*1.5 d5*.5 d5 f5|c5 f5 a5 c6|a#5 a5*.5 g5*.5 g5*2|c5 f5 g5*.5 a5 g5*.5|f5 d6 c6 a#5|a5*1.5 g5*.5 f5 a5|',HALF='g5 a#5*.5 a5*.5 g5 e5',END='g5*.5 a5*.5 g5*.5 e5*.5 f5*2';
const B='d6*1.5 c6*.5 a#5 d6|c6*1.5 a5*.5 a5*2|a#5 a5*.5 a#5*.5 c6 g5|a5*3 r|d6*1.5 c6*.5 a#5 d6|c6 e6*.5 c6*.5 a5 f5|g5 a5*.5 a#5*.5 d6 a#5|c6*2 a#5*.5 g5*.5 e5*.5 d5*.5';
const UNDER='a4 c5 a#4*.5 c5 a#4*.5|d5*1.5 a#4*.5 a#4 d5|a4 c5 f5 a5|g5 f5*.5 d5*.5 e5*2|a4 c5 a#4*.5 c5 a#4*.5|d5 f5 e5 g5|c5*1.5 c5*.5 a4 d5|c5 a#4 a4*2';
const S8='F|Bb|Fa Dm|Gm C|F|Bb C|Am Dm|',MID='Bb|Am|Gm C|F|Bb|Am Dm|Gm|C';
export const VILLAGE={id:'village',name:'Hometown',bpm:104,beats:4,
 chords:{F:['f2','a3 c4 f4'],Fa:['a2','a3 c4 f4'],Bb:['a#2','a#3 d4 f4'],Dm:['d2','a3 d4 f4'],Gm:['g2','a#3 d4 g4'],C:['c2','a#3 c4 e4'],Am:['a2','a3 c4 e4']},
 // name: [General MIDI player, how hard, left to right]
 band:{flute:[73,92,0],clarinet:[71,70,-.35],pawn:[8,66,.45],knight:[12,84,.35],rook:[42,62,-.2],queen:[68,72,.2],king:[60,58,-.45],bells:[9,44,.4],keys:[0,60,.15],bass:[32,78,0]},
 parts:[
 {name:'the piano, and a pawn on the doorstep',bars:'F|Bb|F Dm|Gm C',soft:9,left:[0,2],keys:[1,3],
  pawn:'r*2 a5*.5 a#5*.5 c6|r*2 a#5*.5 c6*.5 d6|r*2 d6*.5 e6*.5 f6|r*2 e6*.5 f6*.5 g6'},
 {name:'the flute comes out, alone with the piano',bars:S8+'Gm C',soft:-5,left:[0,2],keys:[1,3],flute:A+HALF,
  pawn:'r*4|r*4|r*4|r*2 r*.5 e6*.5 f6*.5 g6*.5|r*4|r*4|r*4|r*4'},
 {name:'the bishop walks under it, and the bass',bars:S8+'C F',soft:0,bass:[0,2],keys:[1,1.5,3],shaker:'0.5 1.5 2.5 3.5',flute:A+END,clarinet:UNDER,
  pawn:'r*4|r*4|r*4|r*4|r*4|r*4|r*4|r*2 a5*.5 c6*.5 f6'},
 {name:'the band up: the knight hops in the gaps, bells',bars:MID,soft:5,bass:[0,2],keys:[1,1.5,3],shaker:'0.5 1.5 2.5 3.5',brush:'1 3',flute:B,clarinet:'f5*4|e5*4|d5*2 e5*2|c5*3 r|f5*4|e5*2 d5*2|d5*4|e5*2 c5*2',
  knight:'r*4|r*2 a4*.75 a4*.25 e5|r*4|r a4*.75 a4*.25 c5 f5|r*4|r*4|r*4|r*2 g4*.75 g4*.25 c5',bells:'a#5*.5 d6*.5 f6*3|r*4|r*4|r c6*.5 f6*.5 a6*2|a#5*.5 d6*.5 f6*3|r*4|r*4|r*4'},
 {name:'most go in: knight and bishop talk, then the rook sings',bars:'Bb|F|Gm|C|Bb|F Dm|Gm|C',soft:4,left:[0,2],keys:[1,3],
  knight:'d5*.75 d5*.25 f5 d5*.75 d5*.25 a#5|r*4|d5*.75 d5*.25 g5 d5*.75 d5*.25 a#5|r*4|r*4|r*4|r*4|r*2 g4*.75 g4*.25 c5',
  clarinet:'r*4|r*.5 f4*.5 g4*.5 a4*.5 c5*2|r*4|r*.5 g4*.5 a4*.5 a#4*.5 c5 e5|r*4|r*4|r*4|r*4',rook:'r*4|r*4|r*4|r*4|d4*3 f4|c4*2 a3*2|a#3*2 d4*2|c4*3 r',tom:'r|r|r|r|r|r|r|2 2.5 3 3.5'},
 {name:'everybody: the queen beside the flute, the king behind',bars:S8+'C F',soft:7,bass:[0,1.5,2],keys:[1,1.5,3],shaker:'0.5 1.5 2.5 3.5',tamb:'1 3',brush:'1 3',flute:A+END,queen:UNDER,
  rook:'c4*4|d4*4|c4*2 d4*2|d4*2 c4*2|c4*4|a#3*2 c4*2|c4*2 a3*2|c4*2 a3*2',king:'r*4|r*4|r*4|g4*2 c5*2|r*4|r*4|r*4|r*2 c4*2',knight:'r*4|r*4|r*4|r*2 g4*.75 g4*.25 c5|r*4|r*4|r*4|r*2 a4*.75 a4*.25 f5'},
 {name:'the queen takes the tune, the drums step back',bars:MID,soft:0,bass:[0,2],keys:[1,3],shaker:'1 3',queen:B,rook:'d4*4|c4*4|a#3*2 c4*2|a3*4|d4*4|c4*2 d4*2|a#3*4|c4*4',
  flute:'r*4|r*4|r*4|r*2 c6*.5 a5*.5 c6|f6*2 d6*2|e6*2 d6*2|d6*2 a#5*2|e6*2 r*2',pawn:'r*4|r*2 c6*.5 d6*.5 e6|r*4|r*4|r*4|r*4|r*4|r*4'},
 {name:'only the flute, the piano and the pawn',bars:'F|Bb|Fa Dm|Gm C',soft:-5,left:[0,2],keys:[1,3],flute:'c5 f5 g5*.5 a5 g5*.5|f5*1.5 d5*.5 d5 f5|c5 f5 a5 c6|a#5 a5*.5 g5*.5 g5*2',
  pawn:'r*4|r*4|r*4|r*2 r*.5 e6*.5 f6*.5 g6*.5',tom:'r|r|r|2 2.5 3 3.5'},
 {name:'everybody home',bars:S8+'C F',soft:9,bass:[0,1.5,2],keys:[1,1.5,3],shaker:'0.5 1.5 2.5 3.5',tamb:'1 3',brush:'1 3',flute:A+END,queen:UNDER,
  rook:'c4*4|d4*4|c4*2 d4*2|d4*2 c4*2|c4*4|a#3*2 c4*2|c4*2 a3*2|c4*2 a3*2',king:'c4*4|r*4|r*4|g4*2 c5*2|c4*4|r*4|r*4|c4*2 c4*2',bells:'r*2 r f6|r*4|r*2 r c6|r*4|r*2 r f6|r*4|r*4|r*2 f6*2',
  knight:'r*4|r*2 a#4*.75 a#4*.25 f5|r*4|r*4|r*4|r*4|r*4|r*2 a4*.75 a4*.25 f5'},
 {name:'they say goodnight, one at a time',bars:'Bb C|Am Dm|Gm C|F',soft:2,left:[0,2],keys:[1,3],clarinet:'f4*.5 g4*.5 a#4 c5*2|r*4|r*4|r*4',knight:'r*4|a4*.75 a4*.25 e5 r*2|r*4|r*4',
  flute:'r*4|r*4|r*2 g5*.5 a5*.5 g5*.5 e5*.5|f5*4',rook:'r*4|r*2 a3*2|a#3*2 c4*2|a3*4',pawn:'r*4|r*4|r*4|r*.5 a5*.5 c6*.5 d6*.5 f6*2'},
 ]};

// ---- the same song for playing (Marcos, 25 Dec: "the same song but have the melody tunes that come and go only happen when I press a
// button, one for each, pawn button, rook, horse, bishop"). BASE is the song without those four: the flute, the queen, the king,
// the bells and the band; the piano's right hand sings where they used to talk alone.
const RIGHT={0:'a5*2 c6*2|d6*2 a#5*2|a5*2 f5*2|g5*2 e5*2',4:'f5*1.5 d5*.5 f5*2|a5*1.5 f5*.5 c5*2|a#5*1.5 a5*.5 g5*2|g5*1.5 f5*.5 e5*2|f5*1.5 d5*.5 f5 a#5|a5 f5 d5*2|g5 a5*.5 a#5*.5 d5*2|c5*3 r',9:'f5*2 g5*2|a5*2 f5*2|r*4|r*4'};
export const BASE={...VILLAGE,id:'village-base',band:{flute:VILLAGE.band.flute,queen:VILLAGE.band.queen,king:VILLAGE.band.king,bells:VILLAGE.band.bells,right:[0,74,.05],keys:VILLAGE.band.keys,bass:VILLAGE.band.bass},
 parts:VILLAGE.parts.map((p,i)=>({...p,...(RIGHT[i]?{right:RIGHT[i]}:{})}))};
// Each piece's own tune, written under the whole song from first bar to last, a phrase every two bars, something starting on every
// half bar. A tap opens it at the next half bar and it goes on to the end of its phrase.
// v: the verse, 8 bars · h: the verse's last bar when it comes home · m: the middle · f: where only a few play · z: the last bar
const T={
 pawn:{v:'a5*.5 c6*.5 d6 c6*.5 d6*.5 f6|d6*.5 f6*.5 g6 f6*2|c6*.5 d6*.5 f6 d6*.5 f6*.5 a6|g6*.5 f6*.5 d6 e6*2|a5*.5 c6*.5 d6 c6*.5 d6*.5 f6|d6*.5 f6*.5 g6 e6*2|c6*.5 d6*.5 e6 d6*.5 e6*.5 f6|d6*.5 f6*.5 g6 e6*2',h:'c6*.5 d6*.5 e6 f6*2',
  m:'d6*.5 f6*.5 g6 f6*2|c6*.5 d6*.5 e6 e6*2|d6*.5 f6*.5 g6 e6*.5 f6*.5 g6|c6*.5 d6*.5 f6 a6*2|d6*.5 f6*.5 g6 f6*2|c6*.5 d6*.5 e6 f6*2|d6*.5 f6*.5 g6 d6*.5 f6*.5 g6|c6*.5 d6*.5 e6 g6*2',
  f:'d6*.5 f6*.5 g6 f6*2|a5*.5 c6*.5 d6 c6*2|d6*.5 f6*.5 g6 d6*2|c6*.5 d6*.5 e6 g6*2|d6*.5 f6*.5 g6 f6*2|c6*.5 d6*.5 f6 d6*2|a#5*.5 c6*.5 d6 g6*2|e6*.5 d6*.5 c6 c6*2',z:'a5*.5 c6*.5 d6 f6*2'},
 knight:{v:'f4*.75 f4*.25 c5 c5*.75 c5*.25 f5|a#4*.75 a#4*.25 f5 d5*2|f4*.75 f4*.25 c5 a4*.75 a4*.25 d5|d5*.75 d5*.25 g5 c5*2|f4*.75 f4*.25 c5 c5*.75 c5*.25 f5|a#4*.75 a#4*.25 f5 e5*2|a4*.75 a4*.25 e5 d5*.75 d5*.25 a5|a#4*.75 a#4*.25 g5 e5*2',h:'g4*.75 g4*.25 e5 f5*2',
  m:'a#4*.75 a#4*.25 f5 d5*.75 d5*.25 f5|a4*.75 a4*.25 e5 c5*2|a#4*.75 a#4*.25 g5 g4*.75 g4*.25 e5|a4*.75 a4*.25 c5 f5*2|a#4*.75 a#4*.25 f5 d5*.75 d5*.25 f5|a4*.75 a4*.25 e5 f5*2|d5*.75 d5*.25 g5 a#4*.75 a#4*.25 d5|g4*.75 g4*.25 c5 e5*2',
  f:'d5*.75 d5*.25 f5 d5*.75 d5*.25 a#5|c5*.75 c5*.25 f5 a5*2|d5*.75 d5*.25 g5 d5*.75 d5*.25 a#5|c5*.75 c5*.25 e5 g5*2|d5*.75 d5*.25 f5 d5*.75 d5*.25 a#5|c5*.75 c5*.25 f5 d5*2|a#4*.75 a#4*.25 d5 g5*2|g4*.75 g4*.25 c5 e5*2',z:'f4*.75 f4*.25 c5 f5*2'},
 bishop:{v:'f4*.5 g4*.5 a4*.5 a#4*.5 c5*2|d5*.5 c5*.5 a#4*.5 a4*.5 a#4*2|c5*.5 a#4*.5 a4*.5 g4*.5 f4*2|g4*.5 a4*.5 a#4*.5 d5*.5 c5*2|f4*.5 g4*.5 a4*.5 a#4*.5 c5*2|d5*.5 c5*.5 a#4*.5 f4*.5 g4*2|e4*.5 g4*.5 a4*.5 c5*.5 d5*2|d5*.5 c5*.5 a#4*.5 a4*.5 g4*2',h:'e4*.5 f4*.5 g4*.5 a#4*.5 a4*2',
  m:'a#4*.5 c5*.5 d5*.5 e5*.5 f5*2|e5*.5 d5*.5 c5*.5 a4*.5 c5*2|d5*.5 c5*.5 a#4*.5 a4*.5 g4*2|f4*.5 g4*.5 a4*.5 c5*.5 f5*2|a#4*.5 c5*.5 d5*.5 e5*.5 f5*2|e5*.5 d5*.5 c5*.5 a4*.5 d5*2|g4*.5 a4*.5 a#4*.5 c5*.5 d5*2|e5*.5 d5*.5 c5*.5 a#4*.5 g4*2',
  f:'a#4*.5 c5*.5 d5*.5 e5*.5 f5*2|f4*.5 g4*.5 a4*.5 a#4*.5 c5*2|g4*.5 a4*.5 a#4*.5 c5*.5 d5*2|e5*.5 d5*.5 c5*.5 a#4*.5 g4*2|a#4*.5 c5*.5 d5*.5 e5*.5 f5*2|c5*.5 a#4*.5 a4*.5 g4*.5 f4*2|g4*.5 a4*.5 a#4*.5 c5*.5 d5*2|g4*.5 a4*.5 a#4*.5 d5*.5 c5*2',z:'c5*.5 a#4*.5 a4*.5 g4*.5 a4*2'},
 rook:{v:'a3*2 c4*2|a#3*2 d4*2|c4*2 d4*2|d4*2 c4*2|a3*2 c4*2|d4*2 e4*2|c4*2 a3*2|a#3*2 g3*2',h:'g3*2 f3*2',m:'d4*2 a#3*2|c4*2 a3*2|a#3*2 c4*2|a3*2 f3*2|a#3*2 d4*2|c4*2 d4*2|d4*2 a#3*2|c4*2 g3*2',
  f:'d4*2 f4*2|c4*2 a3*2|a#3*2 d4*2|c4*2 e4*2|f4*2 d4*2|c4*2 a3*2|a#3*2 d4*2|c4*2 c4*2',z:'a3*2 f3*2'}};
export const TAPS=Object.fromEntries(Object.entries(T).map(([who,t])=>{const v=t.v.split('|'),home=[...v.slice(0,7),t.h],m=t.m.split('|');return [who,[...v.slice(0,4),...v,...home,...m,...t.f.split('|'),...home,...m,...v.slice(0,4),...home,...v.slice(5,8),t.z]]}));
export const TAPBAND={pawn:[8,96,.35],knight:[12,112,.3],bishop:[71,92,-.35],rook:[42,96,-.2]};
