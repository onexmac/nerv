// A new version, brought in (Marcos, 23 Dec: "Let's have the app check for new versions on loading screen and bring them.
// If player is pass that ... 4 seconds after the app opens do a small version check, if new version is available bring a
// nearly dark with gradient toast button above the footer saying new version available. On press it reloads the browser
// and brings up the new version from the loading screen"). The loading screen's own check, and the asking itself, are in
// index.html (__rqNew); this is the one after: 4 s after the game opens, and again each time the phone comes back to it.
// Then: "Let's just say update, no icon. Toast rectangle with curved corners". It lives above the footer, on the app's
// pages and in a puzzle or a lesson too (Marcos, 23 Dec: "Red queen is not checking for update when I open the app": it
// was, and kept it to itself until the player left the puzzle); only over a two-player game, the rulebook or a finished
// board does it wait (style.css). When nobody answers, a phone's line still waking up, it asks again, up to four times.
// A pull down or a slide right puts it away until the app is next opened. An artifact has no version to find (__rqNew says none), so eva01 is given one to show
// (RQ_NEWER), and there the press plays the loading screen without reloading.
import {haptic} from './haptic.js';
import * as snd from './sound.js';

const WAIT = 4000, rs = document.getElementById('rs'), key = document.getElementById('newer'), load = window.__rqLoad;
let timer = 0, up = false, tries = 0;
const show = on => {up = on; key.style.removeProperty('--dx'); key.style.removeProperty('--dy'); rs.classList.toggle('newer', on); if (on) rs.classList.add('newer-room'); key.inert = !on};
async function look() {
  if (up || document.hidden) return;
  const v = window.RQ_NEWER || await window.__rqNew?.();
  if (v && !up && !document.hidden) show(true);
  else if (v === null && ++tries < 4 && !document.hidden) {clearTimeout(timer); timer = setTimeout(look, WAIT * tries)}
}
const soon = () => {tries = 0; clearTimeout(timer); timer = setTimeout(look, WAIT)};
if (window.__rqIn) soon(); else document.addEventListener('rq-reveal', soon, {once: true});
document.addEventListener('visibilitychange', () => {if (document.hidden) clearTimeout(timer); else if (window.__rqIn) soon()});
addEventListener('pageshow', e => {if (e.persisted) soon()});

// it follows the finger down and to the right, and goes past the mark
let g = null, dragged = false;
key.addEventListener('pointerdown', e => {g = {x: e.clientX, y: e.clientY, dx: 0, dy: 0}; dragged = false});
key.addEventListener('pointermove', e => {
  if (!g) return;
  g.dx = Math.max(0, e.clientX - g.x); g.dy = Math.max(0, e.clientY - g.y);
  if (!dragged) {if (Math.max(g.dx, g.dy) < 8) return; dragged = true; key.setPointerCapture(e.pointerId); key.classList.add('held')}
  if (g.dx > g.dy) g.dy = 0; else g.dx = 0;
  key.style.setProperty('--dx', g.dx + 'px'); key.style.setProperty('--dy', g.dy + 'px');
});
const drop = e => {
  if (!g) return; const far = dragged && e.type === 'pointerup' && (g.dy > 22 || g.dx > 60), right = g.dx > g.dy; g = null; key.classList.remove('held');
  if (!far) {key.style.setProperty('--dx', '0px'); key.style.setProperty('--dy', '0px'); return}
  haptic(8); key.classList.toggle('aside', right); show(false); setTimeout(() => key.classList.remove('aside'), 500);
};
key.addEventListener('pointerup', drop); key.addEventListener('pointercancel', drop);

key.addEventListener('click', () => {
  if (dragged || !up) {dragged = false; return}
  haptic(12); snd.key('open'); show(false);
  load.cover(() => {if (window.RQ_NEWER) load.again(); else window.__rqFresh()});
});
