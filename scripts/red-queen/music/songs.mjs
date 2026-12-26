// The village's songs, as written: each its own melody, eight bars that ask (a), the two that bring them home (z), and a
// middle (b). The composer (compose.mjs) does the rest: the band's parts, and what every move, take and block plays.
// Marcos, 25 Dec: "Look for reference rpg villages, even indie games ... Always in line with the village rpg, hometown,
// players home kinda vibe. Only last puzzle of a set gets a more tense high expectation tune, also slow tho". What the
// hometowns of those games share: mostly major chords, slow, a tune anyone could hum, a plucked instrument under it,
// little percussion, A A' B, and something always taken out rather than put in.
// Marcos, 25 Dec, on 005: "sounds angry the song, not rpg medieval the shire renaissance protagonist home I want to live
// there kinda song", and "I like wind waker cute songs as well for reference, Pokémon hometowns are also good ref". So the
// eleven of the village keep to one small motif each, said again a step along until it could be hummed; they open on the
// home chord or the fourth, each by a turn of its own (the folk ones by way of F, Bakery round its sweet sevenths), a minor chord is only ever passed through (Am on the way to D), and the
// song is never bent into minor for a danger on the board, as it was until then in two puzzles out of three. Written in G: a note and its sixteenths;
// "-" is a rest. Three beats a bar are 12, four are 16.
// lead: who may carry the tune, a puzzle taking one of them; hands: who plays the chords; gait: how; line: who plays what a
// move brings. black: the player each black piece is (r rook, n knight, b bishop, q queen, k king).
// Marcos, 25 Dec: "is it me or almost everything is around cords? Keys, and wind? ... I preferred the link house, grandma
// song and the outset island", "Pokémon had almost none. Rpg home village", "Flutes, ocarinas, trumpets ... And piano". So a
// song with an answer is two winds or keys talking, nobody strumming: until the first move there are no chords at all, then a
// piano. answer: who sings back in the tune's rests; low: who has the bass; reply: who speaks for black. Its strings are the
// black rook's cello and no other ("Rook as cello sounds fine by me"). The rest are to follow once he has heard these three.
export const SONGS=[
 {id:'hometown',name:'Hometown',beats:4,bpm:78,gait:'pick',lead:['flute','piano','trumpet','ocarina'],hands:['piano'],line:['kalimba','bells'],answer:'clarinet',low:'bassoon',reply:'clarinet',
  a:`G: b4 2 d5 2 g5 4 d5 4 b4 4 | C: c5 2 e5 2 g5 4 e5 8 | G: b4 2 d5 2 g5 4 a5 4 b5 4 | D: a5 4 f#5 4 d5 8 | G: b4 2 d5 2 g5 4 d5 4 b4 4 | C: c5 2 e5 2 a5 4 g5 8 | Am: c5 2 e5 2 a5 4 g5 4 e5 4 | D: d5 12 - 4`,
  z:`D7: c5 2 d5 2 f#5 4 a5 4 f#5 4 | G: g5 4 d5 4 g4 8`,
  b:`C: e5 6 g5 2 c6 8 | G: b5 6 g5 2 d5 8 | C: e5 6 g5 2 a5 4 g5 4 | G: d5 12 - 4 | C: e5 6 g5 2 c6 8 | G: b5 6 a5 2 g5 8 | Am: a5 4 g5 4 e5 4 c5 4 | D7: d5 8 f#5 8`},
 {id:'home',name:"Player's Home",beats:3,bpm:86,gait:'waltz',lead:['piano','flute','box'],hands:['piano'],line:['bells','kalimba'],answer:'clarinet',low:'marimba',reply:'bassoon',
  a:`G: g5 4 d5 4 b4 4 | D: a5 8 f#5 4 | C: g5 4 e5 4 c5 4 | G: d5 12 | G: g5 4 d5 4 b4 4 | D: a5 4 f#5 4 d5 4 | C: e5 4 g5 4 e5 4 | D: d5 12`,
  z:`D7: a4 4 d5 4 f#5 4 | G: g5 12`,
  b:`C: e5 4 g5 4 c6 4 | G: b5 8 g5 4 | C: e5 4 g5 4 a5 4 | G: d5 12 | C: e5 4 g5 4 c6 4 | G: b5 4 a5 4 g5 4 | Am: a5 4 g5 4 e5 4 | D7: f#5 8 d5 4`},
 {id:'market',name:'Market Morning',beats:4,bpm:90,gait:'hop',lead:['accordion','marimba','clarinet'],hands:['guitar','uke'],line:['pizz','marimba'],
  a:`G: d5 2 - 2 b4 2 d5 2 g5 4 d5 4 | C: e5 2 - 2 c5 2 e5 2 g5 4 e5 4 | G: d5 2 - 2 b4 2 d5 2 g5 2 a5 2 b5 4 | D: a5 4 f#5 4 d5 8 | G: d5 2 - 2 b4 2 d5 2 g5 4 d5 4 | C: e5 2 - 2 c5 2 e5 2 a5 4 g5 4 | Am: c5 2 - 2 e5 2 c5 2 e5 4 a5 4 | D: f#5 2 g5 2 f#5 2 e5 2 d5 8`,
  z:`D7: f#5 2 - 2 d5 2 f#5 2 a5 4 f#5 4 | G: g5 2 b5 2 g5 4 g4 8`,
  b:`C: g5 4 e5 2 g5 2 c6 4 g5 4 | G: d5 4 b4 2 d5 2 g5 8 | C: g5 4 e5 2 g5 2 a5 4 g5 4 | G: d5 12 - 4 | C: g5 4 e5 2 g5 2 c6 4 g5 4 | G: b5 4 g5 2 b5 2 d5 8 | Am: a5 4 e5 2 a5 2 g5 4 e5 4 | D7: d5 4 f#5 4 a5 8`},
 {id:'windmill',name:'Windmill',beats:3,bpm:92,gait:'waltz',lead:['clarinet','accordion','fiddle'],hands:['guitar','harp'],line:['harp','pizz'],
  a:`G: d5 6 e5 2 d5 4 | C: g5 8 e5 4 | D: f#5 6 g5 2 a5 4 | G: b5 12 | G: d5 6 e5 2 d5 4 | C: g5 8 e5 4 | A7: c#5 6 e5 2 a5 4 | D: f#5 12`,
  z:`D7: a5 6 f#5 2 d5 4 | G: g5 12`,
  b:`C: c6 6 a5 2 g5 4 | G: b5 8 g5 4 | C: a5 6 g5 2 e5 4 | G: d5 12 | C: c6 6 a5 2 g5 4 | G: b5 8 d5 4 | Am: e5 6 g5 2 a5 4 | D7: f#5 8 a5 4`},
 {id:'pier',name:'Fishing Pier',beats:4,bpm:72,gait:'pick',lead:['ocarina','accordion','flute'],hands:['marimba','piano'],line:['bells','marimba'],answer:'panpipe',low:'bassoon',reply:'clarinet',
  a:`C: e5 6 g5 2 e5 8 | G: d5 6 b4 2 d5 8 | C: e5 6 g5 2 a5 8 | G: b5 6 a5 2 g5 8 | C: e5 6 g5 2 e5 8 | G: d5 6 b4 2 g5 8 | Am: a5 6 g5 2 e5 4 c5 4 | D: d5 12 - 4`,
  z:`D7: f#5 6 a5 2 f#5 4 d5 4 | G: g5 16`,
  b:`G: b5 8 d5 8 | C: c6 8 g5 8 | G: b5 6 a5 2 g5 4 d5 4 | D: a5 12 - 4 | G: b5 8 d5 8 | C: c6 8 g5 8 | Am: a5 6 g5 2 e5 4 c5 4 | D7: f#5 8 a5 8`},
 {id:'bakery',name:'Bakery',beats:4,bpm:84,gait:'hop',lead:['clarinet','marimba','piano'],hands:['uke','piano'],line:['pizz','kalimba'],
  a:`G: g5 2 g5 2 d5 4 e5 4 d5 4 | E7: g#5 2 g#5 2 e5 4 d5 4 b4 4 | Am: c5 2 e5 2 a5 4 g5 4 e5 4 | D: f#5 4 e5 4 d5 8 | G: g5 2 g5 2 d5 4 e5 4 d5 4 | E7: g#5 2 g#5 2 b5 4 g#5 4 e5 4 | A7: a5 2 a5 2 e5 4 c#5 4 e5 4 | D: d5 12 - 4`,
  z:`D7: c5 2 d5 2 f#5 4 a5 4 f#5 4 | G: g5 4 b5 4 g5 8`,
  b:`C: e5 4 - 2 g5 2 c6 4 g5 4 | G: d5 4 - 2 g5 2 b5 4 g5 4 | C: e5 4 - 2 g5 2 a5 4 g5 4 | G: d5 8 b4 8 | C: e5 4 - 2 g5 2 c6 4 g5 4 | G: d5 4 - 2 g5 2 b5 8 | Am: a5 4 - 2 g5 2 e5 4 c5 4 | D7: d5 4 e5 4 f#5 8`},
 {id:'lantern',name:'Lantern Street',beats:4,bpm:72,gait:'roll',lead:['kalimba','fiddle','guitar'],hands:['harp','piano'],line:['guitar','harp'],
  a:`C: e5 4 - 2 g5 2 c6 4 b5 4 | D: a5 12 - 4 | G: b5 4 - 2 g5 2 d5 4 g5 4 | G: d5 12 - 4 | C: e5 4 - 2 g5 2 c6 4 b5 4 | D: a5 4 f#5 4 d5 8 | Am: e5 4 - 2 c5 2 e5 4 a5 4 | D: f#5 12 - 4`,
  z:`D7: a5 4 f#5 4 e5 4 d5 4 | G: g5 16`,
  b:`G: d5 4 g5 4 b5 8 | C: a5 4 g5 4 e5 8 | G: d5 4 g5 4 b5 8 | D: a5 12 - 4 | G: d5 4 g5 4 b5 8 | E7: b5 4 g#5 4 e5 8 | Am: a5 4 g5 4 e5 8 | D7: d5 4 f#5 4 a5 8`},
 {id:'well',name:'Old Well',beats:3,bpm:80,gait:'roll',lead:['harp','clarinet','guitar'],hands:['guitar','harp'],line:['marimba','guitar'],
  a:`G: g4 4 b4 4 d5 4 | D: f#5 8 d5 4 | C: e5 4 g5 4 e5 4 | G: d5 12 | G: g4 4 b4 4 d5 4 | D: f#5 8 a5 4 | C: g5 4 e5 4 c5 4 | D: d5 12`,
  z:`D7: a4 4 c5 4 f#5 4 | G: g5 12`,
  b:`C: g5 8 e5 4 | G: d5 8 b4 4 | C: c5 4 e5 4 g5 4 | D: a5 12 | C: g5 8 e5 4 | G: d5 4 g5 4 b5 4 | Am: a5 4 g5 4 e5 4 | D7: d5 8 f#5 4`},
 // the green country (Marcos, 25 Dec: "Always nice the shire like tunes"), on strings now, not whistles
 {id:'air',name:'Air',beats:4,bpm:76,gait:'roll',lead:['fiddle','harp','ocarina'],hands:['harp'],line:['harp','guitar'],
  a:`G: d5 6 e5 2 g5 4 b5 4 | D: a5 6 g5 2 f#5 8 | C: e5 6 g5 2 e5 4 c5 4 | G: d5 12 - 4 | G: d5 6 e5 2 g5 4 b5 4 | D: a5 6 f#5 2 d5 8 | C: e5 6 g5 2 a5 4 g5 4 | D: d5 12 - 4`,
  z:`D: a5 6 g5 2 f#5 4 e5 4 | G: d5 4 b4 4 g4 8`,
  b:`C: e5 6 g5 2 c6 8 | G: b5 6 a5 2 g5 8 | C: e5 6 g5 2 a5 8 | G: d5 12 - 4 | C: e5 6 g5 2 c6 8 | G: b5 6 a5 2 g5 4 d5 4 | Am: e5 6 g5 2 a5 8 | D7: f#5 8 d5 8`},
 {id:'lane',name:'Lane',beats:4,bpm:84,gait:'hop',lead:['fiddle','accordion','marimba'],hands:['guitar','harp'],line:['pizz','harp'],
  a:`G: g5 3 d5 1 b4 4 d5 4 g5 4 | F: a5 3 f5 1 c5 4 f5 8 | G: b4 3 d5 1 g5 4 b5 4 g5 4 | D: a5 4 f#5 4 d5 8 | G: g5 3 d5 1 b4 4 d5 4 g5 4 | F: a5 3 f5 1 c5 4 a5 8 | C: g5 3 e5 1 c5 4 e5 4 g5 4 | D: d5 3 e5 1 f#5 4 d5 8`,
  z:`D7: a5 3 f#5 1 d5 4 f#5 4 a5 4 | G: g5 3 d5 1 b4 4 g4 8`,
  b:`C: c6 3 a5 1 g5 4 e5 4 g5 4 | G: b5 3 g5 1 d5 4 g5 8 | C: c6 3 a5 1 g5 4 e5 4 g5 4 | D: a5 3 f#5 1 d5 4 a4 8 | C: c6 3 a5 1 g5 4 e5 4 g5 4 | G: b5 3 g5 1 d5 4 b4 8 | Am: c5 3 e5 1 a5 4 g5 4 e5 4 | D7: f#5 4 a5 4 d5 8`},
 {id:'hearth',name:'Hearth',beats:4,bpm:78,gait:'lilt',lead:['guitar','fiddle','piano'],hands:['harp','guitar'],line:['kalimba','harp'],
  a:`G: d5 3 g5 3 b5 2 a5 4 g5 4 | F: a5 3 f5 3 c5 2 f5 8 | C: e5 3 g5 3 a5 2 g5 4 e5 4 | G: d5 12 - 4 | G: d5 3 g5 3 b5 2 a5 4 g5 4 | F: a5 3 f5 3 c5 2 a5 8 | C: g5 3 e5 3 c5 2 e5 4 g5 4 | D: d5 12 - 4`,
  z:`D7: f#5 3 a5 3 f#5 2 e5 4 d5 4 | G: g5 3 d5 3 b4 2 g4 8`,
  b:`C: c6 3 g5 3 e5 2 g5 8 | G: b5 3 g5 3 d5 2 g5 8 | C: e5 3 g5 3 a5 2 g5 4 e5 4 | G: d5 12 - 4 | C: c6 3 g5 3 e5 2 g5 8 | G: b5 3 g5 3 d5 2 b4 8 | Am: c5 3 e5 3 a5 2 g5 4 e5 4 | D7: f#5 3 a5 3 f#5 2 d5 8`},
 // the last puzzle of a set: slow, low, waiting for something
 {id:'gate',name:'The Last Gate',beats:4,bpm:66,gait:'toll',minor:true,lead:['cello','fiddle','piano'],hands:['piano','harp'],line:['harp','piano'],
  a:`Em: e5 8 b5 8 | C: a5 4 g5 4 e5 8 | Am: c5 4 e5 4 a5 6 g5 2 | B7: f#5 8 d#5 8 | Em: e5 4 g5 4 b5 8 | C: c6 6 b5 2 g5 8 | Am: a5 4 g5 4 f#5 4 e5 4 | B7: d#5 4 f#5 4 b5 8`,
  z:`B7: a5 4 f#5 4 d#5 4 b4 4 | Em: e5 16`,
  b:`C: g5 8 e5 4 g5 4 | D: a5 8 f#5 4 a5 4 | Em: b5 12 g5 4 | Em: e5 16 | Am: c6 8 a5 4 e5 4 | Em: b5 8 g5 8 | Am: a5 4 c6 4 e5 8 | B7: f#5 8 b5 8`},
 // the box: the tune the game has had from the start, on a guitar by the window
 {id:'box',name:'The Puzzle Box',beats:4,bpm:80,gait:'pick',lead:['guitar'],hands:['piano'],line:['kalimba','guitar'],
  a:`G: d5 4 b4 2 d5 2 g5 4 f#5 2 e5 2 | Em: e5 4 g5 2 e5 2 b4 8 | C: c5 2 e5 2 g5 2 e5 2 a5 4 g5 4 | D: f#5 2 e5 2 d5 2 c5 2 b4 2 a4 2 d5 4 | G: b4 4 d5 2 g5 2 b5 4 a5 2 g5 2 | C: e5 4 g5 2 e5 2 c5 4 e5 4 | Am: a4 2 c5 2 e5 2 a5 2 g5 2 e5 2 c5 4 | D: d5 4 f#5 2 a5 2 d5 8`,
  z:`D: a5 2 f#5 2 d5 2 f#5 2 e5 2 d5 2 c5 2 b4 2 | G: g5 4 d5 2 b4 2 g4 8`,
  b:`Em: g5 8 f#5 4 e5 4 | C: e5 8 d5 4 c5 4 | G: d5 4 b4 4 g4 4 b4 4 | D: a4 8 f#4 4 a4 4 | Em: b4 4 e5 4 g5 4 b5 4 | Am: a5 8 g5 4 e5 4 | D: f#5 4 a5 4 d6 4 c6 4 | D7: b5 2 a5 2 g5 2 f#5 2 e5 2 d5 2 c5 2 a4 2`},
];
// who each black piece is in the band, song by song: a rook the low string, a knight the hopping one, a bishop the one
// that sings back, a queen the second voice, a king what holds it all together
export const BLACK={
 hometown:{r:'cello',n:'marimba',b:'panpipe',q:'accordion',k:'horn'},home:{r:'cello',n:'kalimba',b:'panpipe',q:'accordion',k:'horn'},market:{r:'bass',n:'marimba',b:'clarinet',q:'fiddle',k:'horn'},
 windmill:{r:'cello',n:'pizz',b:'accordion',q:'fiddle',k:'strings'},pier:{r:'cello',n:'kalimba',b:'clarinet',q:'trumpet',k:'horn'},bakery:{r:'cello',n:'marimba',b:'clarinet',q:'accordion',k:'horn'},
 lantern:{r:'cello',n:'marimba',b:'clarinet',q:'fiddle',k:'strings'},well:{r:'cello',n:'kalimba',b:'fiddle',q:'clarinet',k:'horn'},air:{r:'cello',n:'pizz',b:'clarinet',q:'fiddle',k:'horn'},
 lane:{r:'cello',n:'marimba',b:'clarinet',q:'accordion',k:'horn'},hearth:{r:'cello',n:'kalimba',b:'clarinet',q:'fiddle',k:'strings'},gate:{r:'cello',n:'pizz',b:'clarinet',q:'fiddle',k:'horn'},box:{r:'cello',n:'marimba',b:'clarinet',q:'fiddle',k:'strings'},
};
// The wins (Marcos, 25 Dec: "at least 10 different success fanfares that may go along with certain type of specific songs"):
// each song has its own, in its own instruments. In sixteenths of its own beat, home within a couple of bars.
export const FANFARES=[
 {name:'Fireside',of:'hometown',tune:`C: e5 2 g5 2 c6 4 | D: b5 2 a5 2 f#5 4 | G: g5 2 b5 2 d6 4 g6 12`},
 {name:'Powdered Wig',of:'home',tune:`C: g5 4 e5 4 g5 4 | D7: a5 4 f#5 4 a5 4 | G: b5 4 d6 4 g6 16`},
 {name:'Buckle Shoes',of:'market',tune:`Em: b5 1 e6 1 b5 1 e6 1 | C: c6 1 e6 1 g6 2 | D: f#6 1 e6 1 d6 1 f#6 1 | G: g6 2 d6 2 g6 12`},
 {name:'Harbour',of:'windmill',tune:`C: c6 6 e6 2 g6 4 | D: f#6 6 e6 2 d6 4 | G: g6 16`},
 {name:'Good Catch',of:'pier',tune:`Am: a5 2 c6 2 e6 4 | D7: f#6 4 d6 4 | G: b5 2 d6 2 g6 12`},
 {name:'Two Hops',of:'bakery',tune:`G: d6 2 d6 2 | C: e6 2 g6 2 | D: f#6 3 e6 1 d6 4 | G: g6 4 b5 2 d6 2 g6 12`},
 {name:'Lamplighter',of:'lantern',tune:`Em: b5 4 e6 4 | C: g6 4 e6 4 | D: d6 2 e6 2 f#6 4 | G: g6 16`},
 {name:'Penny in the Well',of:'well',tune:`G: g5 2 a5 2 b5 2 d6 2 e6 2 g6 2 | C: e6 8 c6 4 | G: d6 4 b5 4 g6 16`},
 {name:'Homeward',of:'air',tune:`C: g5 2 a5 2 c6 4 e6 6 d6 2 | G: b5 4 d6 4 g6 12`},
 {name:'Reel',of:'lane',tune:`G: g5 1 b5 1 d6 1 b5 1 | C: c6 1 e6 1 g6 1 e6 1 | D: f#6 1 d6 1 f#6 1 a6 1 | G: g6 4 d6 4 g6 12`},
 {name:'Kettle',of:'hearth',tune:`C: c6 3 e6 3 g6 2 | G: d6 3 e6 1 d6 4 | D: f#6 3 e6 3 d6 2 | G: g6 16`},
 {name:'The Gate Opens',of:'gate',tune:`C: e5 4 g5 4 c6 8 | D: d6 4 c6 4 a5 4 f#6 4 | G: g6 6 d6 2 b5 4 d6 4 g6 16`},
 {name:'Rondo',of:'box',tune:`C: c6 1 b5 1 c6 1 d6 1 | G: d6 2 b5 2 | D: f#6 2 d6 2 | G: g6 12`},
 {name:'Ta-ta-ta TAAA',of:'market',tune:`D: d6 2 d6 1 d6 1 | G: g6 12`},
 {name:'Elevenses',of:'lane',tune:`G: d6 3 e6 1 | C: g6 1 e6 1 c6 2 | D: d6 1 f#6 1 a6 1 f#6 1 | G: g6 12`},
 {name:'Curtsey',of:'home',tune:`Am: a5 6 b5 2 c6 4 | D7: c6 4 a5 4 f#6 4 | G: g6 16`},
];
