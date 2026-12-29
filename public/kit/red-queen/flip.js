// The phone turned on its side (Marcos, 25 Dec: "Allow the app to be played on landscape mode on the phone the footer and
// header both rearrange on the left side. App cannot have touch detection bugs when it flips. Also do this for ipad and
// desktop"). The layout itself is style.css's, one block at its foot (orientation: landscape): the same header and footer
// in a column at the left, the board the height of the screen beside it. What is here is the turn:
//  · whatever a finger holds as the screen turns is let go, nothing played: its square is not where it was. Each module
//    drops its own (onFlip's first), then every pointer still down is told it is over (pointercancel), and the click it
//    may still end in, on whatever is under it by then, is swallowed;
//  · nothing glides from its old place to its new one: no transition runs for the frames of the turn;
//  · what a script measured is measured again (onFlip's second), then again as the phone settles: iOS gives the screen's
//    new size and its safe areas in two or three goes.
const mq = matchMedia('(orientation:landscape),(min-width:1025px) and (hover:hover) and (pointer:fine)'), root = document.documentElement;
export const wide = () => mq.matches;
/** Where a board goes to leave the screen, and comes in from: off to a side upright; on its side, where the column is at
 *  the left, up and from below. */
export const off = d => wide() ? `translateY(${innerHeight * d}px)` : `translateX(${innerWidth * d}px)`;
const drops = [], lays = [];
export const onFlip = (drop, lay) => {if (drop) drops.push(drop); if (lay) lays.push(lay)};

const down = new Map(); let W = innerWidth, side = wide(), eat = 0, timers = [], raf = 0, touched = 0;
addEventListener('pointerdown', e => {down.set(e.pointerId, e.target); touched++; eat = 0}, true);
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => {
  if (!e.isTrusted) return;
  if (down.get(e.pointerId) === null) eat = performance.now();   // it went down before the turn
  down.delete(e.pointerId);
}, true);
addEventListener('click', e => {if (eat && performance.now() - eat < 500) {eat = 0; e.stopImmediatePropagation(); e.preventDefault()}}, true);

const lay = () => {
  scrollTo(0, 0); root.scrollTop = 0;   // iOS can leave the page itself scrolled by the turn: drawn in one place, touched in another
  for (const f of lays) try {f()} catch (err) {console.warn('flip', err)}
};
function turn() {
  if (innerWidth === W && wide() === side) return;
  W = innerWidth; side = wide();
  root.classList.add('turning'); cancelAnimationFrame(raf);
  for (const f of drops) try {f()} catch (err) {console.warn('flip', err)}
  for (const [id, el] of down) if (el) {down.set(id, null); el.dispatchEvent(new PointerEvent('pointercancel', {pointerId: id, bubbles: true, isPrimary: true}))}
  lay();
  let n = 0; const still = () => {if (++n < 4) raf = requestAnimationFrame(still); else root.classList.remove('turning')}; raf = requestAnimationFrame(still);
  timers.forEach(clearTimeout); const at = touched;
  timers = [120, 450, 900].map(ms => setTimeout(() => {if (touched === at) lay()}, ms));
}
addEventListener('resize', turn); mq.addEventListener?.('change', turn); addEventListener('orientationchange', turn);
