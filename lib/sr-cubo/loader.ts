// Sr. Cubo's loading screen (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen but pixel
// for sr. Cubo", then "No loading just the packages moving from left to right", then, from a game's cover, "more like
// this", and of Weave's four sheets "A!", and "let's make the assets in weave ... and then we stick them here"). Below
// the middle of the black screen, Weave's window (scripts/sr-cubo/weave: ld-empty.png, cut into layers by
// cut-loader.py into public/kit/sr-cubo/loader/, placed by loader-art.ts): a warehouse behind a steel frame, a belt
// running low across it through an arched housing on each side. The game's packages ride it left to right, the way a
// row moves in the game: a step at a time, a place each, with a little jolt, three steps and a rest, now and then with
// an empty place, out of the left housing's mouth and into the right one's. Every so many packages (Marcos: "Every ton
// of packages a sr. Cubo goes into the conveyor"), Sr. Cubo rides along too. With each step the belt's slats and
// links slide a place and the rollers turn once; on the rest the lamp blinks. No bar, no count.
//
// It is in the page's first paint (the markup and this script go into the HTML; its look is in tower.css), so it shows
// before the game's code has come. When the game says it is up (tower.ts: "sc-ready") the belt finishes its step, the
// window goes, and the title comes on as the TV does ("sc-reveal", menu.ts boot). On a quick load (the game up within
// 0.14 s) it never shows at all.
import { LOOK, type Square } from "./skins";
import { ART } from "./loader-art";

/** The packages' pixel in the screen's; a place on the belt in their pixels (a package and the gap after it). */
export const LD_PX = 2, LD_PLACE = 24;
/** Sr. Cubo rides along once in this many packages. */
const TON = 14;  // (the first time, two packages after the belt fills, so a short load still sees him)
const KINDS: Square[] = ["red", "orange", "yellow", "green", "blue", "pink"];
export type LoaderArt = "bg.webp" | "fg.webp" | "slats.png" | "links.png" | "hub.png" | "bulb.png";
/** Where the app serves the layers; the lab's build hands its own (the files inlined). */
export const loaderArt = (f: LoaderArt) => `/kit/sr-cubo/loader/${f}`;

const px = (v: number) => `${v}px`;
const at = (x: number, y: number, w: number, h: number) => `left:${px(x)};top:${px(y)};width:${px(w)};height:${px(h)}`;

/** The loading screen's markup. hold (eva01's bench, never the app): the least it stays up, in ms, so the lab shows it. */
export function loaderHtml(hold = 0, art: (f: LoaderArt) => string = loaderArt) {
  const band = (b: { y: number; h: number; tile: number; at: number }, f: LoaderArt, k: string) =>
    `<i class="sc-ld-band ${k}" style="${at(ART.belt.x, b.y, ART.belt.w, b.h)};background-image:url(${art(f)});background-size:${px(b.tile)} 100%;background-position-x:${px(b.at)}" data-at="${b.at}"></i>`;
  const hubs = ART.hub.xs.map((x) => `<img class="sc-ld-hub" alt="" src="${art("hub.png")}" style="${at(x, ART.hub.y, ART.hub.size, ART.hub.size)}">`).join("");
  return `<div class="sc-ld sc-b" id="scLd" data-r="0" role="progressbar" aria-label="Loading Sr. Cubo"${hold ? ` data-hold="${hold}"` : ""}>`
    + `<div class="sc-ld-stage" style="width:${px(ART.w)};height:${px(ART.h)}">`
    + `<img class="sc-ld-bg" alt="" src="${art("bg.webp")}">`
    + band(ART.slats, "slats.png", "sc-ld-slats") + band(ART.links, "links.png", "sc-ld-links")
    + `<div class="sc-ld-row" style="top:${px(ART.top - 18 * LD_PX)}"></div>`
    + `<img class="sc-ld-fg" alt="" src="${art("fg.webp")}">${hubs}`
    + `<img class="sc-ld-bulb" alt="" src="${art("bulb.png")}" style="${at(ART.bulb.x, ART.bulb.y, ART.bulb.w, ART.bulb.h)}">`
    + `</div><div class="sc-ld-kinds" hidden>${KINDS.map((k) => `<i>${LOOK.square(k)}</i>`).join("")}<i>${LOOK.cubo("happy")}</i></div></div>`;
}

/** The loading screen's own script, plain, to run as the page is read. */
export const LOADER_JS = `(function(){var g=document.getElementById('scLd');if(!g)return;
var row=g.querySelector('.sc-ld-row'),bands=g.querySelectorAll('.sc-ld-band'),kinds=g.querySelector('.sc-ld-kinds').children,
P=${LD_PLACE * LD_PX},U=${LD_PX},W=${ART.w},GAP=${(LD_PLACE - 16) * LD_PX},t0=performance.now(),gone=false,
hold=+(g.getAttribute('data-hold')||0),beat=0,last=-1,count=0,edge=W,items=[],timer=0,rolls=[];
for(var b=0;b<bands.length;b++)rolls.push(+bands[b].getAttribute('data-at'));
// the next thing onto the belt, its left edge at the place before edge: a package of any colour, never the one just
// before; now and then a place left empty, never two; once a ton, Sr. Cubo, who takes two places
function next(){var e=document.createElement('i');e.className='sc-ld-pk';
if(count>=${TON}){count=0;last=-1;e.className+=' sc-ld-cubo';e.innerHTML=kinds[kinds.length-1].innerHTML;edge-=2*P;
 e.style.left=(edge+(2*P-GAP-${33 * LD_PX})/2)+'px';row.appendChild(e);items.push({e:e,x:edge,w:2});return;}
edge-=P;if(last>=0&&Math.random()<0.2){last=-1;return;}
var k;do{k=Math.random()*(kinds.length-1)|0}while(k===last);last=k;count++;e.innerHTML=kinds[k].innerHTML;
e.style.left=edge+'px';row.appendChild(e);items.push({e:e,x:edge,w:1});}
while(edge>-P)next();count=${TON - 2};
// a step: the row and the belt's bands move a place right together in whole pixels, the row jolting a pixel up on the
// way; the rollers turn once
function step(){if(!row.animate)return;
var a=row.animate([{transform:'translate(0,0)'},{transform:'translate('+P/2+'px,-'+U+'px)'},{transform:'translate('+P+'px,0)'}],{duration:220,easing:'steps(6,end)'});
for(var b=0;b<bands.length;b++){bands[b].animate([{backgroundPositionX:rolls[b]+'px'},{backgroundPositionX:(rolls[b]+P)+'px'}],{duration:220,easing:'steps(6,end)'});
 rolls[b]+=P;bands[b].style.backgroundPositionX=rolls[b]+'px';}
for(var q=1;q<=4;q++)setTimeout(function(n){return function(){g.setAttribute('data-r',n%4)}}(q),q*55-28);
a.onfinish=function(){edge+=P;for(var i=items.length-1;i>=0;i--){var t=items[i];t.x+=P;
 t.e.style.left=(parseFloat(t.e.style.left)+P)+'px';if(t.x>=W){row.removeChild(t.e);items.splice(i,1);}}
 while(edge>-P)next();};}
// three steps and a rest, as a row clacks along; the lamp blinks on the rest
function tick(){if(gone)return;var b=beat%4;if(b<3)step();g.classList.toggle('sc-ld-lit',b===3);beat++;timer=setTimeout(tick,330);}
timer=setTimeout(tick,420);
function reveal(){window.__scRevealed=true;document.dispatchEvent(new CustomEvent('sc-reveal'));g.style.display='none';}
function out(){if(gone)return;gone=true;clearTimeout(timer);var since=performance.now()-t0-140;
if(since<0&&!hold){g.classList.add('sc-ld-skip');reveal();return;}
setTimeout(function(){g.classList.add('sc-ld-out');setTimeout(reveal,320);},240);}
document.addEventListener('sc-ready',function(){var w=hold-(performance.now()-t0);if(w>0)setTimeout(out,w);else out();});
setTimeout(out,20000);})();`;
