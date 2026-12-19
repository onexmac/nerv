// Sr. Cubo's loading screen, in pixels (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen
// but pixel for sr. Cubo", then "Lower the elements. Can we go a bit more interesting. But new idea, No loading just
// the packages moving from left to right, no sr. Cubo", then, with a game's cover for its look, "Not like that the
// loading more like this"). Below the middle of the black screen, a small window in the boards' steel frame, clamped
// at its sides, looks into the warehouse: a rail along the ceiling with two claws hanging from it, a rack of boxes at
// the back, a lamp, all in one dark tone, and along the floor a belt the game's packages ride left to right the way a
// row moves in the game: a step at a time, a place each, with a little jolt, three steps and a rest. The claws clack a
// pixel with each step and the lamp blinks on the rest. A new package comes on at the left as one goes off at the
// right, now and then with an empty place. No bar, no count: it simply runs until the game is up.
//
// It is in the page's first paint (the markup and this script go into the HTML; its look is in tower.css), so it shows
// before the game's code has come. When the game says it is up (tower.ts: "sc-ready") the belt finishes its step, the
// window goes, and the title comes on as the TV does ("sc-reveal", menu.ts boot). On a quick load (the game up within
// 0.14 s) it never shows at all.
import { LOOK, type Square } from "./skins";

/** The loader's pixel in the screen's; a place on the belt in its pixels (a package and the gap after it). */
export const LD_PX = 3, LD_PLACE = 18;
const KINDS: Square[] = ["red", "orange", "yellow", "green", "blue", "pink"];
/** The room inside the window, the frame's band and the clamps at its sides, in the loader's pixels. */
const RW = 88, RH = 50, F = 3, E = 2, BELT = 6;

const r = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const svg = (w: number, h: number, body: string, cls: string) =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w * LD_PX}" height="${h * LD_PX}" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;

/** The warehouse behind the belt, in one dark tone and its light: rail, claws, rack, lamp. */
function room() {
  let s = r(0, 0, RW, RH, "bk");
  // the rail along the ceiling: a beam and its links
  s += r(0, 4, RW, 1, "sl");
  for (let x = 1; x < RW; x += 4) s += r(x, 2, 3, 1, "sl");
  // a pipe down the left wall, bending in under the rail
  s += r(4, 5, 2, 22, "sl") + r(3, 9, 4, 1, "sh") + r(3, 20, 4, 1, "sh") + r(6, 25, 6, 2, "sl") + r(11, 24, 1, 4, "sh");
  // two claws on their cables, each in its own group so it can clack
  const claw = (x: number, len: number) => `<g class="sc-ld-claw">${r(x + 2, 5, 1, len, "sl")}${r(x, 5 + len, 5, 3, "sl")}${r(x, 6 + len, 5, 1, "sh")}`
    + `${r(x - 1, 8 + len, 1, 3, "sl")}${r(x + 5, 8 + len, 1, 3, "sl")}${r(x, 11 + len, 1, 1, "sl")}${r(x + 4, 11 + len, 1, 1, "sl")}</g>`;
  s += claw(22, 6) + claw(46, 10);
  // the lamp: its shade on the rail and a bulb that blinks
  s += r(33, 5, 1, 3, "sl") + r(31, 8, 5, 2, "sl") + r(31, 8, 5, 1, "sh") + r(32, 10, 3, 1, "lp");
  // the rack at the back, with boxes on its shelves
  const rx = 64, rw = 21;
  s += r(rx, 10, 1, RH - BELT - 10, "sl") + r(rx + rw, 10, 1, RH - BELT - 10, "sl");
  for (const y of [10, 21, 32]) s += r(rx, y, rw + 1, 1, "sh");
  s += r(rx + 2, 15, 5, 6, "sl") + r(rx + 8, 17, 4, 4, "sl") + r(rx + 14, 14, 6, 7, "sl");
  s += r(rx + 2, 27, 7, 5, "sl") + r(rx + 11, 25, 5, 7, "sl") + r(rx + 17, 28, 3, 4, "sl");
  return svg(RW, RH, s, "sc-ld-back");
}

/** The window's frame: the boards' steel band, lit along its top, shaded along its foot, a cut line round the room,
 *  vents in its top, bolts in its corners, and a clamp on each side. */
function frame() {
  const W = RW + 2 * F, H = RH + 2 * F, ow = W + 2 * E;
  let s = `<path class="f" fill-rule="evenodd" d="M${E + 1} 0H${E + W - 1}V1H${E + W}V${H - 1}H${E + W - 1}V${H}H${E + 1}V${H - 1}H${E}V1H${E + 1}Z`
    + `M${E + F} ${F}V${F + RH}H${E + F + RW}V${F}Z"/>`;
  s += r(E + 1, 0, W - 2, 1, "h") + r(E, 1, 1, H - 2, "h") + r(E + 1, H - 1, W - 2, 1, "l") + r(E + W - 1, 1, 1, H - 2, "l");
  // the cut line round the room
  s += r(E + F - 1, F - 1, RW + 2, 1, "c") + r(E + F - 1, F + RH, RW + 2, 1, "c") + r(E + F - 1, F, 1, RH, "c") + r(E + F + RW, F, 1, RH, "c");
  // vents in the top band, bolts in the corners
  for (let i = 0; i < 6; i++) s += r(E + W / 2 - 11 + i * 4, 1, 2, 1, "c");
  for (const [x, y] of [[E + 1, 1], [E + W - 2, 1], [E + 1, H - 2], [E + W - 2, H - 2]]) s += r(x, y, 1, 1, "k");
  // the clamps on the sides
  const cy = Math.round(H / 2) - 6;
  for (const x of [0, ow - E - 1]) s += r(x, cy, E + 1, 12, "f") + r(x, cy, E + 1, 1, "h") + r(x, cy + 11, E + 1, 1, "l") + r(x + 1, cy + 3, 1, 1, "k") + r(x + 1, cy + 8, 1, 1, "k");
  return svg(ow, H, s, "sc-ld-frame");
}

/** The loading screen's markup. hold (eva01's bench, never the app): the least it stays up, in ms, so the lab shows it. */
export function loaderHtml(hold = 0) {
  return `<div class="sc-ld sc-b" id="scLd" role="progressbar" aria-label="Loading Sr. Cubo"${hold ? ` data-hold="${hold}"` : ""}>`
    + `<div class="sc-ld-stage"><div class="sc-ld-room">${room()}<div class="sc-ld-row"></div><div class="sc-ld-belt"></div></div>${frame()}</div>`
    + `<div class="sc-ld-kinds" hidden>${KINDS.map((k) => `<i>${LOOK.square(k)}</i>`).join("")}</div></div>`;
}

/** The loading screen's own script, plain, to run as the page is read. */
export const LOADER_JS = `(function(){var g=document.getElementById('scLd');if(!g)return;
var belt=g.querySelector('.sc-ld-belt'),row=g.querySelector('.sc-ld-row'),kinds=g.querySelector('.sc-ld-kinds').children,
claws=g.querySelectorAll('.sc-ld-claw'),P=${LD_PLACE * LD_PX},U=${LD_PX},t0=performance.now(),gone=false,
hold=+(g.getAttribute('data-hold')||0),beat=0,roll=0,last=0,timer=0;
// a package of any colour, never the one just before; now and then a place left empty, never two, so the belt shows
function pk(){var e=document.createElement('i');e.className='sc-ld-pk';
if(last>=0&&Math.random()<0.25){last=-1;return e;}
var k;do{k=Math.random()*kinds.length|0}while(k===last&&kinds.length>1);last=k;e.innerHTML=kinds[k].innerHTML;return e;}
for(var i=0;i<${Math.ceil(RW / LD_PLACE) + 2};i++)row.appendChild(pk());
// a step: the row and the belt move a place right together, jolting a pixel up on the way, in whole pixels; the claws clack
function step(){if(!row.animate)return;
var a=row.animate([{transform:'translate(0,0)'},{transform:'translate('+P/2+'px,-'+U+'px)'},{transform:'translate('+P+'px,0)'}],{duration:220,easing:'steps(3,end)'});
belt.animate([{backgroundPositionX:roll+'px'},{backgroundPositionX:(roll+P)+'px'}],{duration:220,easing:'steps(6,end)'});
roll+=P;belt.style.backgroundPositionX=roll+'px';
for(var j=0;j<claws.length;j++)claws[j].animate([{transform:'translate(0,0)'},{transform:'translate(0,1px)'},{transform:'translate(0,0)'}],{duration:220,delay:j*60,easing:'steps(2,end)'});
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
