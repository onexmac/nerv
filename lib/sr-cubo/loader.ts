// Sr. Cubo's loading screen (Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen but pixel
// for sr. Cubo", "No loading just the packages moving from left to right", then "Let's use the quota thing we made but
// horizontal and a tad longer for this. Above it should say Señor Cubo in title art"). On black, a little below the
// middle: the name in the title's letters (font.ts, logo), and under it the order slip's tray (tower.css, .sc-tray)
// laid on its side, five places long, its belt rolling right. The game's packages ride it left to right the way a row
// moves in the game, a place a step, three steps and a rest, now and then with an empty place; once a loop of them
// (Marcos: "Every ton of packages a sr. Cubo goes into the conveyor") Sr. Cubo rides along, two places long. No bar,
// no count.
//
// It is in the page's first paint (the markup and this script go into the HTML; its look is in tower.css), so it shows
// before the game's code has come. When the game says it is up (tower.ts: "sc-ready") the
// screen goes, and the title comes on as the TV does ("sc-reveal", menu.ts boot). On a quick load (the game up within
// 0.14 s) it never shows at all.
import { LOOK, SHADES, type Square } from "./skins";
import { logoSvg } from "./font";

/** The tray's pixel in the screen's (tower.css, .sc-ld --u); a place on its belt, and how many it holds. */
export const LD_PX = 3, LD_PLACE = 20, LD_PLACES = 5;
/** The belt's loop, in places: the packages are laid once as the page is read, a loop of this many places repeated,
 *  and the belt runs as one animation of its transform, which the browser plays off the page's thread, so the game
 *  booting behind it never stalls a step (Marcos, 19 Dec: "Why it flickers? It stutters the loading": each step was
 *  a timer, and a late one let the row snap back a place before it was moved on). Sr. Cubo rides once a loop. */
const LOOP = 18;
/** A beat, and a step within it: three steps and a rest. */
const BEAT = 330, STEP = 220;
const KINDS: Square[] = ["red", "orange", "yellow", "green", "blue", "pink"];

/** The run: each step a place in five whole jumps, held through the rest of its beat, a rest after every third. Each
 *  jump is written as its own pair of keyframes a millisecond apart, the timing linear, never steps(): WebKit plays an
 *  animation off the page's thread only when its timing is smooth, and with steps() the game booting still stalled it
 *  on the iPhone (Marcos, 19 Dec: "It still stutters on artifact"). */
function run() {
  const beats = LOOP + LOOP / 3, T = beats * BEAT, JUMP = STEP / 5, pc = (t: number) => `${((t / T) * 100).toFixed(4)}%`;
  const x = (n: number) => `{transform:translateX(calc(var(--u) * ${n}))}`;
  let k = `0%${x(0)}`;
  for (let j = 0; j < LOOP; j++) {
    const t = (j + Math.floor(j / 3)) * BEAT;
    for (let n = 1; n <= 5; n++) {
      const at = t + n * JUMP, from = j * LD_PLACE + (n - 1) * (LD_PLACE / 5), to = from + LD_PLACE / 5;
      k += `${pc(at - 1)}${x(from)}${pc(at)}${x(to)}`;
    }
  }
  return `@keyframes sc-ld-run{${k}100%${x(LOOP * LD_PLACE)}}`
    + `.sc-ld-track{left:calc(var(--u) * ${-LOOP * LD_PLACE});width:calc(var(--u) * ${(LOOP + LD_PLACES) * LD_PLACE});animation:sc-ld-run ${T}ms linear 120ms infinite}`;
}

/** The loading screen's markup. hold: the least it stays up, in ms, counted from the page's start (the app 2000,
 * Marcos, 20 Dec: "On safari it happens so fast that we cannot tell, as like at least a forced 2 seconds so i can see";
 * eva01's bench 3000). */
export function loaderHtml(hold = 0) {
  const word = (t: string) => { const l = logoSvg(t, [SHADES.cubo]); return `<span class="sc-px" style="--pw:${l.w};--ph:${l.h}">${l.svg}</span>`; };
  return `<div class="sc-ld sc-b" id="scLd" role="progressbar" aria-label="Loading Señor Cubo"${hold ? ` data-hold="${hold}"` : ""}><style>${run()}</style>`
    + `<div class="sc-ld-stage"><div class="sc-ld-name" aria-hidden="true">${word("SEÑOR")}${word("CUBO")}</div>`
    + `<div class="sc-ld-gear"><i class="sc-ld-clamp sc-ld-clamp-l"></i><div class="sc-tray"><div class="sc-ld-belt"><div class="sc-ld-track"></div></div></div><i class="sc-ld-clamp sc-ld-clamp-r"></i></div></div>`
    + `<div class="sc-ld-kinds" hidden>${KINDS.map((k) => `<i>${LOOK.square(k)}</i>`).join("")}<i>${LOOK.cubo("happy")}</i></div></div>`;
}

/** The loading screen's own script, plain, to run as the page is read: it lays the loop once, then only waits. */
export const LOADER_JS = `(function(){var g=document.getElementById('scLd');if(!g)return;
var track=g.querySelector('.sc-ld-track'),kinds=g.querySelector('.sc-ld-kinds').children,L=${LOOP},N=${LOOP + LD_PLACES},
t0=performance.now(),gone=false,hold=+(g.getAttribute('data-hold')||0),seq=[],last=-1;
// the loop, read right to left as it comes on: Sr. Cubo two places in from the left of the first screen, so he is on
// within a few steps; packages of any colour, never two alike side by side, now and then an empty place, never two
for(var p=0;p<L;p++){if(p===L-4){seq.push('c','');last=-1;p++;continue;}
 if(last!==-2&&p!==L-5&&p!==L-2&&Math.random()<0.2){seq.push('');last=-2;continue;}
 var k;do{k=Math.random()*(kinds.length-1)|0}while(k===last||(p===L-1&&k===seq[0]));last=k;seq.push(k);}
for(var q=0;q<N;q++){var s=seq[q%L];if(s===''||s===undefined)continue;var e=document.createElement('i');
 e.className='sc-chip'+(s==='c'?' sc-ld-cubo':'');e.style.left='calc(var(--u) * '+(q*${LD_PLACE})+')';
 e.innerHTML=kinds[s==='c'?kinds.length-1:s].innerHTML;track.appendChild(e);}
function reveal(){window.__scRevealed=true;document.dispatchEvent(new CustomEvent('sc-reveal'));g.style.display='none';}
function out(){if(gone)return;gone=true;var since=performance.now()-t0-140;
if(since<0&&!hold){g.classList.add('sc-ld-skip');reveal();return;}
g.classList.add('sc-ld-out');setTimeout(reveal,320);}
document.addEventListener('sc-ready',function(){var w=hold-(performance.now()-t0);if(w>0)setTimeout(out,w);else out();});
setTimeout(out,20000);})();`;
