// Sr. Cubo's loading screen, in pixels (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen
// but pixel for sr. Cubo"). Red Queen's, made of the game's own stuff: on black, Sr. Cubo, bobbing a pixel and blinking
// now and then, over a loading bar built as the truck's gauge is, a steel frame round a dark well, the honey filling it
// a whole pixel at a time. Both are one group, centred a touch above the middle. It is in the page's first paint (the
// markup and this script go into the HTML; its look is in tower.css), so it shows before the game's code has come.
//
// The fill creeps from the first paint, steps up as the page's code arrives, and fills as the game says it is up
// (tower.ts: "sc-ready"); then the group shrinks out in steps, the screen goes, and the title comes on as the TV does
// ("sc-reveal", menu.ts boot). On a quick load (the game up within 0.14 s) it never shows at all.
import { LOOK } from "./skins";

/** How wide the bar is, in its pixels; each is four of the screen's (the mark is drawn at the same four). */
export const LD_PX = 4, LD_W = 40;

/** The loading screen's markup. hold (eva01's bench, never the app): the least it stays up, in ms, so the lab shows it. */
export function loaderHtml(hold = 0) {
  return `<div class="sc-ld sc-b" id="scLd" role="progressbar" aria-label="Loading Sr. Cubo"${hold ? ` data-hold="${hold}"` : ""}>`
    + `<div class="sc-ld-stage"><span class="sc-ld-mark"><span class="sc-ld-o">${LOOK.cubo("smile")}</span>`
    + `<span class="sc-ld-b">${LOOK.cubo("blink")}</span></span>`
    + `<span class="sc-ld-bar"><i class="sc-ld-fill"></i></span></div></div>`;
}

/** The loading screen's own script, plain, to run as the page is read. */
export const LOADER_JS = `(function(){var g=document.getElementById('scLd');if(!g)return;
var f=g.querySelector('.sc-ld-fill'),t0=performance.now(),real=0,shown=0,gone=false,hold=+(g.getAttribute('data-hold')||0);
function paint(){var t=(performance.now()-t0)/1000,p=Math.max(real,.7*(1-Math.exp(-t/(hold?hold/2000:5))));if(p>shown)shown=p;
f.style.width=Math.round(shown*${LD_W})*${LD_PX}+'px';}
var iv=setInterval(paint,120);paint();
function at(p){real=Math.max(real,p);paint();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){at(.3);});else at(.3);
addEventListener('load',function(){at(.8);});
function reveal(){window.__scRevealed=true;document.dispatchEvent(new CustomEvent('sc-reveal'));g.style.display='none';}
function out(){if(gone)return;gone=true;clearInterval(iv);var since=performance.now()-t0-140;
if(since<0&&!hold){g.classList.add('sc-ld-skip');reveal();return;}
at(1);setTimeout(function(){g.classList.add('sc-ld-out');setTimeout(reveal,320);},420);}
document.addEventListener('sc-ready',function(){var w=hold-(performance.now()-t0);if(w>0)setTimeout(out,w);else out();});
setTimeout(out,20000);})();`;
