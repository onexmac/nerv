// Sr. Cubo's loading screen, in pixels (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen
// but pixel for sr. Cubo", then "Lower the elements. Can we go a bit more interesting. But new idea, No loading just
// the packages moving from left to right, no sr. Cubo", then, with a game's cover for its look, "Not like that the
// loading more like this", "it's more like just a clever hole and the frame as a dent", "let's weave it better", and
// of Weave's four, "A!"). Below the middle of the black screen, a window in light steel, its band lit along the top,
// seamed and bolted, looks into the warehouse: a rail along the ceiling, a claw hanging from it, a lamp, a pipe, a rack
// of boxes. Low across it a belt runs, slanted slats on a row of big rollers, and on each side a rounded steel housing
// bulges out of the frame with an arched mouth the belt runs through: the packages come out of the left one and go
// into the right one, the way a row moves in the game: a step at a time, a place each, with a little jolt, three steps
// and a rest, now and then with an empty place. The rollers turn a full turn with each step (Marcos: "a way to convey
// spinning rollers below the conveyor belt"), the claw clacks and the lamp blinks on the rest. No bar, no count.
//
// It is in the page's first paint (the markup and this script go into the HTML; its look is in tower.css), so it shows
// before the game's code has come. When the game says it is up (tower.ts: "sc-ready") the belt finishes its step, the
// window goes, and the title comes on as the TV does ("sc-reveal", menu.ts boot). On a quick load (the game up within
// 0.14 s) it never shows at all.
import { LOOK, type Square } from "./skins";

/** The loader's pixel in the screen's; a place on the belt in its pixels (a package and the gap after it). */
export const LD_PX = 2, LD_PLACE = 24;
const KINDS: Square[] = ["red", "orange", "yellow", "green", "blue", "pink"];
/** The whole drawing, the window's room inside it, the belt's top and its rollers, in the loader's pixels. */
const SW = 160, SH = 84, RX = 18, RY = 6, RW = 124, RH = 70, TOP = 58, ROLL = 62;

type Ink = string | null;
/** A little pixel canvas: shapes paint names of colours (tower.css gives them), and it comes out as an svg of runs. */
class Px {
  c: Ink[];
  constructor(public w: number, public h: number) { this.c = new Array(w * h).fill(null); }
  set(x: number, y: number, k: Ink) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = k; }
  rect(x: number, y: number, w: number, h: number, k: Ink) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, k); }
  /** A rectangle with round corners, the named ones (tl tr bl br) of radius r. */
  round(x: number, y: number, w: number, h: number, r: number, k: Ink, corners = "tl tr bl br") {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const left = i < x + r, right = i >= x + w - r, up = j < y + r, down = j >= y + h - r;
      const at = left && up && corners.includes("tl") ? [x + r, y + r] : right && up && corners.includes("tr") ? [x + w - r, y + r]
        : left && down && corners.includes("bl") ? [x + r, y + h - r] : right && down && corners.includes("br") ? [x + w - r, y + h - r] : null;
      if (at) { const dx = i + 0.5 - at[0], dy = j + 0.5 - at[1]; if (dx * dx + dy * dy > r * r) continue; }
      this.set(i, j, k);
    }
  }
  disc(cx: number, cy: number, r: number, k: Ink) {
    for (let j = Math.floor(cy - r); j < cy + r; j++) for (let i = Math.floor(cx - r); i < cx + r; i++) {
      const dx = i + 0.5 - cx, dy = j + 0.5 - cy; if (dx * dx + dy * dy <= r * r) this.set(i, j, k);
    }
  }
  svg(cls: string, x = 0, y = 0) {
    let s = "";
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w;) {
      const k = this.c[j * this.w + i]; let n = 1;
      while (i + n < this.w && this.c[j * this.w + i + n] === k) n++;
      if (k) s += `<rect x="${i}" y="${j}" width="${n}" height="1" class="${k}"/>`;
      i += n;
    }
    return `<svg class="${cls}" style="left:${x * LD_PX}px;top:${y * LD_PX}px" viewBox="0 0 ${this.w} ${this.h}" width="${this.w * LD_PX}" height="${this.h * LD_PX}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  }
}

/** The room behind the belt: its wall, the housings' dark mouths, the rail, a pipe, the rack of boxes, the floor. */
function back() {
  const p = new Px(SW, SH);
  p.rect(RX, RY, RW, RH, "rm");
  p.rect(6, 32, 16, 31, "hole"); p.rect(SW - 22, 32, 16, 31, "hole");
  // the rail along the ceiling and its truss
  p.rect(RX, 10, RW, 1, "sd"); p.rect(RX, 11, RW, 3, "sl"); p.rect(RX, 14, RW, 1, "sd");
  for (let x = RX + 3; x < RX + RW; x += 8) p.rect(x, 12, 4, 1, "sd");
  // a pipe down from the rail, an elbow and its flange
  p.rect(36, 15, 4, 21, "sl"); p.rect(36, 15, 1, 21, "sh"); p.rect(35, 21, 6, 2, "sh");
  p.rect(36, 33, 14, 4, "sl"); p.rect(36, 33, 14, 1, "sh"); p.rect(50, 31, 2, 8, "sh"); p.rect(52, 32, 1, 6, "sd");
  // the rack: posts, shelves, boxes with their tape
  p.rect(106, 20, 2, 38, "sd"); p.rect(134, 20, 2, 38, "sd");
  for (const y of [20, 33, 46]) p.rect(106, y, 30, 2, "sd");
  for (const [x, y, w, h] of [[110, 26, 9, 7], [121, 28, 6, 5], [128, 25, 5, 8], [109, 38, 10, 8], [121, 40, 10, 6], [110, 50, 8, 8], [120, 52, 11, 6]]) {
    p.rect(x, y, w, h, "sl"); p.rect(x, y, w, 1, "sh"); p.rect(x + (w >> 1), y + 1, 1, 2, "sd");
  }
  // the floor under the rollers
  p.rect(RX, ROLL + 10, RW, RY + RH - ROLL - 10, "sd");
  return p.svg("sc-ld-back");
}

/** The claw hanging from the rail, on its own so it can clack. */
function claw() {
  const p = new Px(16, 24);
  p.rect(3, 0, 10, 4, "sd"); p.rect(4, 1, 8, 2, "sh");
  for (let y = 4; y < 12; y++) {
    const z = (y >> 1) & 1;
    p.rect(7 + z, y, 1, 1, "sd"); p.rect(8 - z, y, 1, 1, "sl");
  }
  p.rect(4, 12, 8, 4, "sd"); p.rect(5, 13, 6, 2, "sl"); p.rect(7, 13, 2, 1, "sh");
  for (const f of [false, true]) {
    const X = (x: number, w: number) => (f ? 16 - x - w : x);
    p.rect(X(2, 2), 15, 2, 2, "sd"); p.rect(X(1, 2), 17, 2, 4, "sd"); p.rect(X(2, 2), 21, 2, 1, "sd"); p.rect(X(3, 2), 22, 2, 1, "sd");
  }
  return p.svg("sc-ld-claw", 64, 14);
}

/** The lamp under the rail, its bulb blinking on the rests. */
function lamp() {
  const p = new Px(12, 10);
  p.rect(5, 0, 2, 5, "sd"); p.rect(3, 5, 6, 1, "sh"); p.rect(2, 6, 8, 1, "sl"); p.rect(1, 7, 10, 1, "sl"); p.rect(0, 8, 12, 1, "sd");
  p.rect(4, 9, 4, 1, "lp");
  return p.svg("sc-ld-lamp", 86, 15);
}

/** The belt's chain: a lit edge over slanted slats, a pitch of three, laid a place longer than the room so it can step. */
function chain() {
  const w = SW + LD_PLACE, p = new Px(w, 4);
  p.rect(0, 0, w, 1, "chh");
  for (let y = 1; y < 4; y++) for (let x = 0; x < w; x++) p.set(x, y, (x + y) % 3 === 0 ? "chl" : "ch");
  return p.svg("sc-ld-chain", -LD_PLACE, TOP);
}

/** The rollers under it: dark wheels with a ring and a hub, and, in four more drawings, a spoke on each ring a quarter
 *  turn on from the last (up, right, down, left: the way a belt moving right turns them); the script shows one. */
const ROLLERS = Array.from({ length: 11 }, (_, i) => RX + 1 + i * 11);
function rollers() {
  const p = new Px(SW, 10);
  for (const x of ROLLERS) { p.disc(x + 5, 5, 5, "rr"); p.disc(x + 5, 5, 3.5, "rmid"); p.disc(x + 5, 5, 1.5, "rhub"); }
  let s = p.svg("sc-ld-rollers", 0, ROLL);
  [[0, -3], [3, 0], [0, 3], [-3, 0]].forEach(([dx, dy], n) => {
    const q = new Px(SW, 10);
    for (const x of ROLLERS) q.rect(x + 4 + dx, 4 + dy, 2, 2, "sp");
    s += q.svg(`sc-ld-sp s${n}`, 0, ROLL);
  });
  return s;
}

/** The frame: the steel band, outlined, lit along its top and left, shaded along its foot and right, a bevel round the
 *  room, seams and rivets, bolts in the corners, a plate in the foot; and the two housings, rounded where they stand
 *  out of it, each with its arched mouth (the room shows through it, its dark painted behind). */
function frame() {
  const p = new Px(SW, SH), fx = 12, fw = SW - 24;
  p.round(fx, 0, fw, SH, 5, "ol"); p.round(fx + 1, 1, fw - 2, SH - 2, 4, "st");
  p.rect(fx + 3, 1, fw - 6, 1, "hi"); p.rect(fx + 1, 4, 1, SH - 8, "hi"); p.rect(fx + 3, SH - 2, fw - 6, 1, "lo"); p.rect(fx + fw - 2, 4, 1, SH - 8, "lo");
  p.rect(RX - 2, RY - 2, RW + 4, 1, "lo"); p.rect(RX - 2, RY - 1, 1, RH + 2, "lo"); p.rect(RX - 1, RY + RH + 1, RW + 2, 1, "hi"); p.rect(RX + RW + 1, RY - 1, 1, RH + 2, "hi");
  p.rect(RX - 1, RY - 1, RW + 2, RH + 2, "ol"); p.rect(RX, RY, RW, RH, null);
  // seams across the top band, a rivet either side; bolts in the corners; a plate in the foot
  for (const x of [56, 104]) { p.rect(x, 1, 1, 3, "lo"); p.rect(x + 1, 1, 1, 3, "hi"); p.rect(x - 3, 2, 1, 1, "hi"); p.rect(x + 4, 2, 1, 1, "hi"); }
  for (const [x, y] of [[fx + 3, 2], [fx + fw - 5, 2], [fx + 3, SH - 4], [fx + fw - 5, SH - 4]]) { p.rect(x, y, 2, 2, "lo"); p.set(x, y, "hi"); }
  for (const x of [30, SW - 46]) { p.round(x, SH - 5, 16, 3, 1, "ol"); p.rect(x + 2, SH - 4, 12, 1, "lo"); }
  // the housings
  for (const f of [false, true]) {
    const X = (x: number, w: number) => (f ? SW - x - w : x), c = (s: string) => (f ? s.replace(/l/g, "R").replace(/r/g, "l").replace(/R/g, "r") : s);
    p.round(X(0, 27), 25, 27, SH - 25, 8, "ol", c("tl bl")); p.round(X(1, 25), 26, 25, SH - 27, 7, "st", c("tl bl"));
    p.rect(X(8, 18), 26, 18, 1, "hi"); p.rect(X(1, 2), 33, 2, SH - 42, f ? "lo" : "hi"); p.rect(X(8, 10), SH - 2, 10, 1, "lo");
    p.rect(X(26, 1), 25, 1, 15, "ol");
    // the arched mouth: outlined, then opened, and open on into the room under the lip and down to the chain
    p.round(X(5, 18), 31, 18, 33, 9, "ol", "tl tr"); p.round(X(6, 16), 32, 16, 32, 8, null, "tl tr");
    p.rect(X(6, 2), 40, 2, 22, "lo"); p.rect(X(22, 6), 40, 6, 22, null); p.rect(X(22, 5), 39, 5, 1, "ol");
    p.rect(X(5, 22), TOP + 4, 22, 1, "ol");
    // under the chain it is the room's rollers' floor again
    p.rect(X(RX, 9), ROLL, 9, RY + RH - ROLL, null); p.rect(X(RX - 1, 1), ROLL, 1, RY + RH - ROLL, "ol");
  }
  return p.svg("sc-ld-frame");
}

/** The loading screen's markup. hold (eva01's bench, never the app): the least it stays up, in ms, so the lab shows it. */
export function loaderHtml(hold = 0) {
  return `<div class="sc-ld sc-b" id="scLd" data-r="0" role="progressbar" aria-label="Loading Sr. Cubo"${hold ? ` data-hold="${hold}"` : ""}>`
    + `<div class="sc-ld-stage"><div class="sc-ld-room">${back()}${claw()}${lamp()}<div class="sc-ld-row"></div>${chain()}${rollers()}</div>${frame()}</div>`
    + `<div class="sc-ld-kinds" hidden>${KINDS.map((k) => `<i>${LOOK.square(k)}</i>`).join("")}</div></div>`;
}

/** The loading screen's own script, plain, to run as the page is read. */
export const LOADER_JS = `(function(){var g=document.getElementById('scLd');if(!g)return;
var row=g.querySelector('.sc-ld-row'),chain=g.querySelector('.sc-ld-chain'),kinds=g.querySelector('.sc-ld-kinds').children,
claws=g.querySelectorAll('.sc-ld-claw'),P=${LD_PLACE * LD_PX},U=${LD_PX},t0=performance.now(),gone=false,
hold=+(g.getAttribute('data-hold')||0),beat=0,last=0,timer=0;
// a package of any colour, never the one just before; now and then a place left empty, never two
function pk(){var e=document.createElement('i');e.className='sc-ld-pk';
if(last>=0&&Math.random()<0.2){last=-1;return e;}
var k;do{k=Math.random()*kinds.length|0}while(k===last&&kinds.length>1);last=k;e.innerHTML=kinds[k].innerHTML;return e;}
for(var i=0;i<${Math.ceil(SW / LD_PLACE) + 2};i++)row.appendChild(pk());
// a step: the row and the chain move a place right together in whole pixels, the row jolting a pixel up on the way;
// the rollers turn once, the claw clacks
function step(){if(!row.animate)return;
var a=row.animate([{transform:'translate(0,0)'},{transform:'translate('+P/2+'px,-'+U+'px)'},{transform:'translate('+P+'px,0)'}],{duration:220,easing:'steps(6,end)'});
chain.animate([{transform:'translateX(0)'},{transform:'translateX('+P+'px)'}],{duration:220,easing:'steps(6,end)'});
for(var q=1;q<=4;q++)setTimeout(function(n){return function(){g.setAttribute('data-r',n%4)}}(q),q*55-28);
for(var j=0;j<claws.length;j++)claws[j].animate([{transform:'translate(0,0)'},{transform:'translate(0,'+U+'px)'},{transform:'translate(0,0)'}],{duration:220,easing:'steps(2,end)'});
a.onfinish=function(){row.removeChild(row.lastChild);row.insertBefore(pk(),row.firstChild);};}
// three steps and a rest, as a row clacks along; the lamp blinks on the rest
function tick(){if(gone)return;var b=beat%4;if(b<3)step();g.classList.toggle('sc-ld-lit',b===3);beat++;timer=setTimeout(tick,330);}
timer=setTimeout(tick,420);
function reveal(){window.__scRevealed=true;document.dispatchEvent(new CustomEvent('sc-reveal'));g.style.display='none';}
function out(){if(gone)return;gone=true;clearTimeout(timer);var since=performance.now()-t0-140;
if(since<0&&!hold){g.classList.add('sc-ld-skip');reveal();return;}
setTimeout(function(){g.classList.add('sc-ld-out');setTimeout(reveal,320);},240);}
document.addEventListener('sc-ready',function(){var w=hold-(performance.now()-t0);if(w>0)setTimeout(out,w);else out();});
setTimeout(out,20000);})();`;
