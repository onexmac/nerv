// Sr. Cubo's loading screen (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen but pixel
// for sr. Cubo", "No loading just the packages moving from left to right", then "Let's use the quota thing we made but
// horizontal and a tad longer for this. Above it should say Señor Cubo in title art"). On black, a little below the
// middle: the name in the title's letters (font.ts, logo), and under it the order slip's tray (tower.css, .sc-tray)
// laid on its side, five places long, its belt rolling right. The game's packages ride it left to right the way a row
// moves in the game, a place a step, three steps and a rest, now and then with an empty place; once a ton of them
// (Marcos: "Every ton of packages a sr. Cubo goes into the conveyor") Sr. Cubo rides along, two places long. No bar,
// no count.
//
// It is in the page's first paint (the markup and this script go into the HTML; its look is in tower.css), so it shows
// before the game's code has come. When the game says it is up (tower.ts: "sc-ready") the belt finishes its step, the
// screen goes, and the title comes on as the TV does ("sc-reveal", menu.ts boot). On a quick load (the game up within
// 0.14 s) it never shows at all.
import { LOOK, SHADES, type Square } from "./skins";
import { logoSvg } from "./font";

/** The tray's pixel in the screen's (tower.css, .sc-ld --u); a place on its belt, and how many it holds. */
export const LD_PX = 3, LD_PLACE = 20, LD_PLACES = 5;
/** Sr. Cubo rides along once in this many packages (the first time, two after the belt fills, so a short load still
 *  sees him). */
const TON = 14;
const KINDS: Square[] = ["red", "orange", "yellow", "green", "blue", "pink"];

/** The loading screen's markup. hold (eva01's bench, never the app): the least it stays up, in ms, so the lab shows it. */
export function loaderHtml(hold = 0) {
  const word = (t: string) => { const l = logoSvg(t, [SHADES.cubo]); return `<span class="sc-px" style="--pw:${l.w};--ph:${l.h}">${l.svg}</span>`; };
  return `<div class="sc-ld sc-b" id="scLd" role="progressbar" aria-label="Loading Señor Cubo"${hold ? ` data-hold="${hold}"` : ""}>`
    + `<div class="sc-ld-stage"><div class="sc-ld-name" aria-hidden="true">${word("SEÑOR")}${word("CUBO")}</div>`
    + `<div class="sc-ld-gear"><i class="sc-ld-clamp sc-ld-clamp-l"></i><div class="sc-tray"><div class="sc-ld-belt"><div class="sc-ld-row"></div></div></div><i class="sc-ld-clamp sc-ld-clamp-r"></i></div></div>`
    + `<div class="sc-ld-kinds" hidden>${KINDS.map((k) => `<i>${LOOK.square(k)}</i>`).join("")}<i>${LOOK.cubo("happy")}</i></div></div>`;
}

/** The loading screen's own script, plain, to run as the page is read. */
export const LOADER_JS = `(function(){var g=document.getElementById('scLd');if(!g)return;
var belt=g.querySelector('.sc-ld-belt'),row=g.querySelector('.sc-ld-row'),kinds=g.querySelector('.sc-ld-kinds').children,
P=${LD_PLACE * LD_PX},W=${LD_PLACES * LD_PLACE * LD_PX},t0=performance.now(),gone=false,
hold=+(g.getAttribute('data-hold')||0),beat=0,last=-1,count=0,edge=W,items=[],roll=0,timer=0;
// the next thing onto the belt, at the place before edge: a package of any colour, never the one just before; now and
// then a place left empty, never two; once a ton, Sr. Cubo, who takes two places
function next(){var e=document.createElement('i');e.className='sc-chip';
if(count>=${TON}){count=0;last=-1;e.className+=' sc-ld-cubo';e.innerHTML=kinds[kinds.length-1].innerHTML;edge-=2*P;}
else{edge-=P;if(last>=0&&Math.random()<0.2){last=-1;return;}
 var k;do{k=Math.random()*(kinds.length-1)|0}while(k===last);last=k;count++;e.innerHTML=kinds[k].innerHTML;}
e.style.left=edge+'px';row.appendChild(e);items.push({e:e,x:edge});}
while(edge>-P)next();count=${TON - 2};
// a step: the packages and the belt's arrows move a place right together, in whole pixels
function step(){if(!row.animate)return;
var a=row.animate([{transform:'translateX(0)'},{transform:'translateX('+P+'px)'}],{duration:220,easing:'steps(5,end)'});
belt.animate([{backgroundPositionX:roll+'px'},{backgroundPositionX:(roll+P)+'px'}],{duration:220,easing:'steps(5,end)'});
roll+=P;belt.style.backgroundPositionX=roll+'px';
a.onfinish=function(){edge+=P;for(var i=items.length-1;i>=0;i--){var t=items[i];t.x+=P;t.e.style.left=t.x+'px';
 if(t.x>=W){row.removeChild(t.e);items.splice(i,1);}}while(edge>-P)next();};}
// three steps and a rest, as a row clacks along
function tick(){if(gone)return;if(beat%4<3)step();beat++;timer=setTimeout(tick,330);}
timer=setTimeout(tick,420);
function reveal(){window.__scRevealed=true;document.dispatchEvent(new CustomEvent('sc-reveal'));g.style.display='none';}
function out(){if(gone)return;gone=true;clearTimeout(timer);var since=performance.now()-t0-140;
if(since<0&&!hold){g.classList.add('sc-ld-skip');reveal();return;}
setTimeout(function(){g.classList.add('sc-ld-out');setTimeout(reveal,320);},240);}
document.addEventListener('sc-ready',function(){var w=hold-(performance.now()-t0);if(w>0)setTimeout(out,w);else out();});
setTimeout(out,20000);})();`;
