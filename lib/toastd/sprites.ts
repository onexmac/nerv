// The interface's drawings, a letter a pixel (the colours are PIX, in ./palette.ts; a dot is nothing). The guns are his own three,
// redrawn small: the double barrel with its orange band, the eye on a needle, and the one with the glass heart.
export const ART: Record<string, string> = {
  gun1: `
......kkkkkkkkkkkkkkkkkkkk
kkkk.kkmmmmmmmmmkhhkmmmmlk
kiikkkiiiiiiiiiikyykiiiimk
kidkykyokdddddddkookddddik
kidkokoyokkkkkkkkbbkkkkkkk
kidkokyoikmmmmmmkhhkmmmmlk
kidkoyokikiiiiiikyykiiiimk
kidkookkikddddddkookddddik
kidkkkkkkkkkkkkkkkkkkkkkkk
kddkkmik.k................
kkkkkiikkk................
....kidk..................
....kkkk..................`,
  gun2: `
......kkkkkk..............
.kkkkkwwwwwwkkk...........
kmikwwwkkkkwwwwkkkk.......
kikkwwkoyyokwwwkmmkkkkk...
ki.kwkoyhhyokwwkmmmmmmkkkk
kikkwkyhwwhykwskiiiiiiiiyh
kiikskoyhhyoksskddddddkkkk
.kikssknyynkssskddkkkkk...
.kikkssskkkkssskkik.......
..kikkssssssskkkik........
...kikkkkkkkkkik..........
....kkiiiiiiiikk..........
......kkkkkkkk............`,
  gun3: `
........kkkkkkkkkk........
........kimkbbkmbk........
........kdikeekiek........
kkkk.....kkkkkkkk.........
kiikkkkkkbbbwbbekkkkkkkkkk
kidkykykbbwkkkbeekmmkhhkmk
kidkokyobwkdddkbekiikyykik
kidkoyokbbkdikkbekkkkbbkkk
kidkyokibbkdddkbekmmkhhkmk
kidkokikebbkkkbeekiikyykik
kddkkkkkkebbbbeekkkkkkkkkk
kkkkkik.kkeeeekkik........
....kiikkkkkkkkkk.........
.....kkk..................`,
  shell: `
kkkkkk
khyyok
khyyok
kyyonk
kyoonk
kyoonk
kkkkkk
kwlsmk
kslmmk
kkkkkk`,
  sliders: `
...kk......
wwwkkwwwwww
...kk......
...........
.......kk..
wwwwwwwkkww
.......kk..
...........
..kk.......
wwkkwwwwwww
..kk.......`,
  close: `
w.......w
ww.....ww
.ww...ww.
..ww.ww..
...www...
..ww.ww..
.ww...ww.
ww.....ww
w.......w`,
  left: `
...w
..ww
.www
wwww
.www
..ww
...w`,
  right: `
w...
ww..
www.
wwww
www.
ww..
w...`,
  // The lights, as a shooter's shots are drawn: solid, a white heart, and flat bands out to a line of ink. None is ever see-through.
  ball1: `
.kkk.
khhhk
khwhk
kyhyk
.kkk.`,
  ball2: `
..kkk..
.kyhyk.
kyhwhyk
khwwwhk
kyhwhyk
.koyok.
..kkk..`,
  ball3: `
..kkkkk..
.koyyyok.
koyhhhyok
kyhwwwhyk
kyhwwwhyk
kyhwwwhyk
koyhhhyok
.kooyook.
..kkkkk..`,
  no: `
.kkk...kkk.
kwwwk.kwwwk
khwwwkwwwhk
.khwwwwwhk.
..khwwwhk..
.khwwwwwhk.
khwwwkwwwhk
kyyyk.kyyyk
.kkk...kkk.`,
  // what a gun is on: four corners
  on: `
kkkkkk...kkkkkk
kwwwwk...kwwwwk
kwwhhk...khhwwk
kwhkkk...kkkhwk
kwhk.......khwk
kkkk.......kkkk
...............
...............
...............
kkkk.......kkkk
khyk.......kyhk
khykkk...kkkyhk
khhyyk...kyyhhk
khhhhk...khhhhk
kkkkkk...kkkkkk`,
  bone: `
.hh.....hh.
hhhh...hhhh
hyyyhhhyyyh
.yyyyyyyyy.
yyyyoooyyyy
oooo...oooo
.oo.....oo.`,
};
/** The marks that also come cold, while there's nothing behind them, and red, when they lead to something that hurts. */
export const MARKS = ["ball1", "ball2", "ball3", "no", "halo", "halo2"];
export const COLD: Record<string, string> = { w: "l", h: "m", y: "i", o: "d", k: "k" }, HURT: Record<string, string> = { w: "w", h: "p", y: "r", o: "q", k: "k" };
