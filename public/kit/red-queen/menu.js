// The footer on the main screens (Marcos, 22 Dec: "The footer let's change it. Let's have a book icon monochrome queen, then
// a bookmark (puzzle box), then two pawns with a slash ... here is for red queen board ... and then settings a rook"): four
// keys. Two are pages, the puzzle box and the settings ("Settings now are on the page not a card that grows"), the mark
// under the keys sliding from one to the other; two are things that come out of their key and go back into it, the book of
// rules (rulebook.js) and the two-player board (tall.js). A tap on the page you are on goes to its top.
import {soundOn, setSound, musicOn, setMusic, key as note, fly} from './sound.js';
import {haptic} from './haptic.js';
import {LANG, setLang} from './lang.js';
import {figurine} from './figurines.js';
const $ = id => document.getElementById(id), rs = $('rs'), home = $('home'), page = $('settings'), tabs = $('tabs');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
page.querySelector('.hr').innerHTML = figurine('r');
const TILT = 'red-queen-tilt';
let tiltOn = (() => {try {return localStorage.getItem(TILT) !== 'off'} catch {return true}})();
window.__rqTiltOff = !tiltOn;
const sw = (el, v) => el.setAttribute('aria-checked', String(v));
// The Cubes' words for it: the key says what you would become
const langKey = () => {
  const es = LANG === 'es', k = $('pLang');
  k.textContent = es ? "I'M A GRINGO" : 'MI HABLO ESPANHOL'; k.setAttribute('aria-label', es ? 'Back to English' : 'Todo en español');
};
sw($('pSound'), soundOn()); sw($('pMusic'), musicOn()); sw($('pTilt'), tiltOn); langKey();
$('pSound').addEventListener('click', () => {const v = !soundOn(); if (!v) note('off'); setSound(v); sw($('pSound'), v); if (v) note('on'); haptic(6)});
$('pMusic').addEventListener('click', () => {const v = !musicOn(); setMusic(v); sw($('pMusic'), v); note(v ? 'on' : 'off'); haptic(6)});
$('pTilt').addEventListener('click', () => {
  tiltOn = !tiltOn; window.__rqTiltOff = !tiltOn; try {localStorage.setItem(TILT, tiltOn ? 'on' : 'off')} catch {}
  sw($('pTilt'), tiltOn); note(tiltOn ? 'on' : 'off'); haptic(6);
});
addEventListener('rq-lang', langKey);
$('pLang').addEventListener('click', () => {setLang(LANG === 'es' ? 'en' : 'es'); note('lang'); haptic(6)});
// one page leaves up into a fade as the other rises into its place (upr); the box is only put out of sight, never away, so
// it is where it was left when it comes back
let at = 'box', gone = 0;
// the mark under the keys, on a spring: a tap halfway through turns it round from where it is, at the speed it has
const mark = tabs.querySelector('.tabs-at');
let mx = 1, mv = 0, mto = 1, mrun = 0;
function slide(to) {
  mto = to;
  if (reduce.matches) {cancelAnimationFrame(mrun); mrun = 0; mx = to; mv = 0; mark.style.translate = `${mx * 100}% 0`; return}
  if (mrun) return;
  let last = performance.now();
  const step = now => {
    for (let dt = Math.min(.05, Math.max(0, now - last) / 1000); dt > 0; dt -= .004) {const h = Math.min(dt, .004); mv += (340 * (mto - mx) - 27 * mv) * h; mx += mv * h}
    last = now; const done = Math.abs(mto - mx) < .001 && Math.abs(mv) < .01; if (done) {mx = mto; mv = 0}
    mark.style.translate = `${(mx * 100).toFixed(2)}% 0`; mrun = done ? 0 : requestAnimationFrame(step);
  };
  mrun = requestAnimationFrame(step);
}
const free = () => rs.classList.contains('at-home') && !['flying', 'swap', 'duel-on', 'book-on'].some(c => rs.classList.contains(c));
const RISE = [{opacity: 0, translate: '0 24px', scale: .98}, {opacity: 1, translate: '0 0', scale: 1}], LEAVE = [{opacity: 1, translate: '0 0', scale: 1}, {opacity: 0, translate: '0 -16px', scale: .985}];
function go(to) {
  if (to === at) {(to === 'box' ? home : page).scrollTo({top: 0, behavior: reduce.matches ? 'auto' : 'smooth'}); return}
  at = to; const set = to === 'set'; slide(set ? 3 : 1); clearTimeout(gone);
  $('tabBox').toggleAttribute('aria-current', !set); $('tabSet').toggleAttribute('aria-current', set);
  for (const id of ['tabBox', 'tabSet']) if ($(id).hasAttribute('aria-current')) $(id).setAttribute('aria-current', 'page');
  for (const el of [home, page]) for (const a of el.getAnimations()) if (a.id === 'page') a.cancel();
  const come = el => {if (!reduce.matches) el.animate(RISE, {id: 'page', duration: 460, delay: 90, easing: 'cubic-bezier(.25,1.25,.45,1)', fill: 'backwards'})};
  const off = (el, then) => {if (reduce.matches) {then(); return} el.animate(LEAVE, {id: 'page', duration: 200, easing: 'ease-in', fill: 'forwards'}); gone = setTimeout(() => {then(); for (const a of el.getAnimations()) if (a.id === 'page') a.cancel()}, 200)};
  if (set) {page.hidden = false; page.scrollTop = 0; come(page); off(home, () => home.classList.add('away'))}
  else {home.classList.remove('away'); come(home); off(page, () => {page.hidden = true})}
}
const tap = (id, f) => $(id).addEventListener('click', () => {if (!free()) return; haptic(6); f($(id))});
tap('tabBox', () => {note('close'); go('box')});
tap('tabSet', () => {note('open'); go('set')});
tap('tabBook', el => document.dispatchEvent(new CustomEvent('rq-book', {detail: el})));
tap('tabBoard', el => {fly(); document.dispatchEvent(new CustomEvent('rq-duel', {detail: el}))});
addEventListener('keydown', e => {if (e.key === 'Escape' && at === 'set' && free() && !document.querySelector('.log-dim.open')) go('box')});
