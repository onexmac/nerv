// Sr. Cubo's loading screen, in pixels (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen
// but pixel for sr. Cubo", then "Lower the elements. Can we go a bit more interesting. But new idea, No loading just
// the packages moving from left to right, no sr. Cubo", then, with a game's cover for its look, "Not like that the
// loading more like this", and "we need gates like the ref I showed you, from where the packages come and go", then "it's more like just a
// clever hole and the frame as a dent"). Below
// the middle of the black screen, a small window in the boards' steel frame looks into the warehouse: a rail along the ceiling with two claws hanging from it, a rack of boxes at
// the back, a lamp, all in one dark tone, and along the floor a belt that comes in through a hole in the frame's
// left side and goes out through one in its right: there the frame dents outward round the belt, a pocket of the room,
// and the packages slip in and out of a dark slot in its wall. The chain riding a row of rollers that turn a full
// turn with each step (Marcos: "a way to convey spinning rollers below the conveyor belt"); on it the game's packages ride left to right the way a
// row moves in the game: a step at a time, a place each, with a little jolt, three steps and a rest. The claws clack a
// pixel with each step and the lamp blinks on the rest. A new package comes on at the left as one goes off at the
// right, now and then with an empty place: they come out of the left hole and go into the right one. No bar, no count: it simply runs until the game is up.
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
const RW = 88, RH = 50, F = 3, BELT = 9;
/** How far the frame dents out round the holes, and the pocket inside it: from a pixel over a package's top down to
 *  the belt's chain, which runs out through it (the rollers stay in). */
const D = 5, PT = RH - BELT - 19, PB = RH - BELT + 3;

const r = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const svg = (w: number, h: number, body: string, cls: string) =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w * LD_PX}" height="${h * LD_PX}" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;

/** The warehouse behind the belt, in one dark tone and its light: rail, claws, rack, lamp. */
function room() {
  let s = r(0, 0, RW, RH, "bk");
  // the rail along the ceiling: a beam and its links
  s += r(0, 4, RW, 1, "sl");
  for (let x = 1; x < RW; x += 4) s += r(x, 2, 3, 1, "sl");
  // a pipe down from the rail, bending off to the right
  s += r(11, 5, 2, 14, "sl") + r(10, 9, 4, 1, "sh") + r(11, 17, 7, 2, "sl") + r(17, 16, 1, 4, "sh");
  // two claws on their cables, each in its own group so it can clack
  const claw = (x: number, len: number) => `<g class="sc-ld-claw">${r(x + 2, 5, 1, len, "sl")}${r(x, 5 + len, 5, 3, "sl")}${r(x, 6 + len, 5, 1, "sh")}`
    + `${r(x - 1, 8 + len, 1, 3, "sl")}${r(x + 5, 8 + len, 1, 3, "sl")}${r(x, 11 + len, 1, 1, "sl")}${r(x + 4, 11 + len, 1, 1, "sl")}</g>`;
  s += claw(22, 6) + claw(46, 10);
  // the lamp: its shade on the rail and a bulb that blinks
  s += r(33, 5, 1, 3, "sl") + r(31, 8, 5, 2, "sl") + r(31, 8, 5, 1, "sh") + r(32, 10, 3, 1, "lp");
  // the rack at the back, with boxes on its shelves
  const rx = 57, rw = 20;
  s += r(rx, 10, 1, RH - BELT - 10, "sl") + r(rx + rw, 10, 1, RH - BELT - 10, "sl");
  for (const y of [10, 21, 32]) s += r(rx, y, rw + 1, 1, "sh");
  s += r(rx + 2, 15, 5, 6, "sl") + r(rx + 8, 17, 4, 4, "sl") + r(rx + 14, 14, 6, 7, "sl");
  s += r(rx + 2, 27, 7, 5, "sl") + r(rx + 11, 25, 5, 7, "sl") + r(rx + 17, 28, 3, 4, "sl");
  return svg(RW, RH, s, "sc-ld-back");
}

/** The rollers under the chain, a place apart in sixes: round, lit on top, a hub, and a spoke in each of its four
 *  turns (s0 up, then right, down, left: the way a belt moving right turns them), the script showing one at a time. */
function rollers() {
  let s = "";
  for (let x = 1; x < RW; x += 6) {
    s += r(x + 1, 0, 3, 1, "rh") + r(x, 1, 5, 3, "rb") + r(x, 1, 1, 1, "rh") + r(x + 4, 3, 1, 1, "rl") + r(x + 1, 4, 3, 1, "rl");
    s += r(x + 2, 2, 1, 1, "rk");
    s += `<g class="s0">${r(x + 2, 0, 1, 2, "rs")}</g><g class="s1">${r(x + 3, 2, 2, 1, "rs")}</g>`
      + `<g class="s2">${r(x + 2, 3, 1, 2, "rs")}</g><g class="s3">${r(x, 2, 2, 1, "rs")}</g>`;
  }
  return svg(RW, 5, s, "sc-ld-rollers");
}

/** The window's frame: the boards' steel band, lit along its top and left, shaded along its foot and right, a cut line
 *  round the room; vents in its top and bolts in its corners. At the floor it dents out on both sides round the belt
 *  and its packages, a bracket of band, and the dent's wall has the hole the packages go through: a dark slot from the belt up to a package's height. */
function frame() {
  const W = RW + 2 * F, H = RH + 2 * F, ow = W + 2 * D, pt = F + PT, pb = F + PB, rb = F + RH, x0 = D + F, x1 = D + F + RW;
  const t = pt - F, u = pb + F, R = D + W;
  const poly = (pts: number[][]) => "M" + pts.map(([x, y]) => `${x} ${y}`).join("L") + "Z";
  let s = `<path class="f" fill-rule="evenodd" d="${poly([[D + 1, 0], [R - 1, 0], [R - 1, 1], [R, 1], [R, t], [ow - 1, t], [ow - 1, t + 1], [ow, t + 1], [ow, u - 1], [ow - 1, u - 1], [ow - 1, u],
    [R, u], [R, H - 1], [R - 1, H - 1], [R - 1, H], [D + 1, H], [D + 1, H - 1], [D, H - 1], [D, u], [1, u], [1, u - 1], [0, u - 1], [0, t + 1], [1, t + 1], [1, t], [D, t], [D, 1], [D + 1, 1]])}`
    + `${poly([[x0, F], [x1, F], [x1, pt], [ow - F, pt], [ow - F, pb], [x1, pb], [x1, rb], [x0, rb], [x0, pb], [F, pb], [F, pt], [x0, pt]])}"/>`;
  // light on the top edges and the left, shade on the feet and the right
  s += r(D + 1, 0, W - 2, 1, "h") + r(D, 1, 1, t - 1, "h") + r(D, u, 1, H - 1 - u, "h") + r(1, t, D, 1, "h") + r(R, t, D - 1, 1, "h") + r(0, t + 1, 1, u - t - 2, "h");
  s += r(D + 1, H - 1, W - 2, 1, "l") + r(R - 1, 1, 1, t - 1, "l") + r(R - 1, u, 1, H - 1 - u, "l") + r(1, u - 1, D, 1, "l") + r(R, u - 1, D - 1, 1, "l") + r(ow - 1, t + 1, 1, u - t - 2, "l");
  // the cut line round the room and its pockets
  s += r(x0 - 1, F - 1, RW + 2, 1, "c") + r(x0 - 1, rb, RW + 2, 1, "c");
  for (const [a, b] of [[F, t], [pb, rb - pb]]) s += r(x0 - 1, a, 1, b, "c") + r(x1, a, 1, b, "c");
  for (const y of [pt - 1, pb]) s += r(F - 1, y, D + 1, 1, "c") + r(x1, y, D + 1, 1, "c");
  // the holes: a dark slot in each dent's wall, from the chain up to a package's height
  s += r(F - 2, pt, 2, pb - pt, "e") + r(ow - F, pt, 2, pb - pt, "e");
  // vents in the top band, bolts in the corners
  for (let i = 0; i < 6; i++) s += r(D + W / 2 - 11 + i * 4, 1, 2, 1, "c");
  for (const [x, y] of [[D + 1, 1], [D + W - 2, 1], [D + 1, H - 2], [D + W - 2, H - 2]]) s += r(x, y, 1, 1, "k");
  return svg(ow, H, s, "sc-ld-frame");
}

/** The room's outline, in the screen's pixels: the window, and a pocket out into each dent. */
function roomClip() {
  const p = (x: number, y: number) => `${x * LD_PX}px ${y * LD_PX}px`, R = D + RW, O = RW + 2 * D;
  return `polygon(${[p(D, 0), p(R, 0), p(R, PT), p(O, PT), p(O, PB), p(R, PB), p(R, RH), p(D, RH), p(D, PB), p(0, PB), p(0, PT), p(D, PT)].join(",")})`;
}

/** The loading screen's markup. hold (eva01's bench, never the app): the least it stays up, in ms, so the lab shows it. */
export function loaderHtml(hold = 0) {
  return `<div class="sc-ld sc-b" id="scLd" data-r="0" role="progressbar" aria-label="Loading Sr. Cubo"${hold ? ` data-hold="${hold}"` : ""}>`
    + `<div class="sc-ld-stage"><div class="sc-ld-room" style="clip-path:${roomClip()}">${room()}<div class="sc-ld-row"></div><div class="sc-ld-belt">${rollers()}</div></div>${frame()}</div>`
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
for(var i=0;i<${Math.ceil((RW + 2 * D) / LD_PLACE) + 2};i++)row.appendChild(pk());
// a step: the row and the belt move a place right together, jolting a pixel up on the way, in whole pixels; the claws clack
function step(){if(!row.animate)return;
var a=row.animate([{transform:'translate(0,0)'},{transform:'translate('+P/2+'px,-'+U+'px)'},{transform:'translate('+P+'px,0)'}],{duration:220,easing:'steps(3,end)'});
belt.animate([{backgroundPositionX:roll+'px'},{backgroundPositionX:(roll+P)+'px'}],{duration:220,easing:'steps(6,end)'});
roll+=P;belt.style.backgroundPositionX=roll+'px';
for(var q=1;q<=4;q++)setTimeout(function(n){return function(){g.setAttribute('data-r',n%4)}}(q),q*55-55+27);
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
