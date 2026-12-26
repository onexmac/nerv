// The footer on the main screens (Marcos, 22 Dec): four keys. The queen is main, the knight the Puzzle Box, the rook
// the settings ("Settings now are on the page not a card that grows"), the rulebook lying under their title; the mark
// under the keys slides from one page to the other. The two pawns and the slash are the two-player board, which comes out
// from behind the footer and goes back behind it (tall.js). A tap on the page you are on goes to its top.
import {soundOn, setSound, musicOn, setMusic, key as note, fly, fanfare, fanfares, songs, listen} from './sound.js';
import {haptic} from './haptic.js';
import {LANG, setLang} from './lang.js';
const $ = id => document.getElementById(id), rs = $('rs'), home = $('home'), page = $('settings'), tabs = $('tabs');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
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
// eva01's bench: every song by its name, with the ways it is won, to be listened to (Marcos, 25 Dec). Lab only
if (document.documentElement.hasAttribute('data-lab')) {
  const el = document.createElement('div'); el.className = 'fans';
  const wins = of => fanfares.map((f, k) => f.of === of ? `<button type="button" class="win" data-f="${k}">${f.name}</button>` : '').join('');
  el.innerHTML = '<b>Songs and fanfares</b>' + songs.map(([id, n, set], i) => `${set !== songs[i - 1]?.[2] ? `<b>${set}</b>${wins(set) && `<div>${wins(set)}</div>`}` : ''}<div><button type="button" data-s="${id}">${n}</button>${wins(id)}</div>`).join('');
  $('pMusic').after(el); el.addEventListener('click', e => {const b = e.target.closest('button'); if (!b) return; haptic(6); if (b.dataset.s) listen(b.dataset.s); else fanfare(+b.dataset.f)});
}
addEventListener('rq-lang', langKey);
$('pLang').addEventListener('click', () => {setLang(LANG === 'es' ? 'en' : 'es'); note('lang'); haptic(6)});
let at = 'box', shown = 'box', kept = 'box', gone = 0;
// the mark under the keys, on a spring: a tap halfway through turns it round from where it is, at the speed it has
const mark = tabs.querySelector('.tabs-at');
let mx = 0, mv = 0, mto = 0, mrun = 0;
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
// one page leaves up into a fade, then the other rises into its place (upr). The box and the bookmarks are the one section,
// showing its sets or only the ones kept (#home.marks), each with its own place in the scroll; a page out of sight stays
// laid out, so it is where it was left when it comes back
const KEYS = {box: ['tabBox', 0], marks: ['tabMarks', 1], set: ['tabSet', 3]}, tops = {box: 0, marks: 0}, elOf = p => p === 'set' ? page : home;
const still = () => {clearTimeout(gone); for (const el of [home, page]) for (const a of el.getAnimations()) if (a.id === 'page') a.cancel()};
function lay(p) {
  if (shown !== 'set') tops[kept] = home.scrollTop;
  shown = p; home.classList.toggle('away', p === 'set'); page.classList.toggle('away', p !== 'set');
  if (p === 'set') {page.scrollTop = 0; return}
  if (p !== kept) {home.classList.toggle('marks', p === 'marks'); kept = p; home.scrollTop = tops[p]}
}
function key(p) {
  at = p; for (const k in KEYS) {const el = $(KEYS[k][0]); if (k === p) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current')}
}
function go(to) {
  if (to === at) {const c = to === 'box' && home.querySelector('.cover'), top = c && home.scrollTop < 40 ? c.offsetHeight : 0;   // eva04: from the one diagram to the sets, and back
    elOf(to).scrollTo({top, behavior: reduce.matches ? 'auto' : 'smooth'}); return}
  key(to); slide(KEYS[to][1]); still();
  if (reduce.matches) {lay(to); return}
  if (to === shown) return;   // turned back before the page had left
  const from = elOf(shown);
  from.animate(LEAVE, {id: 'page', duration: 150, easing: 'ease-in', fill: 'forwards'});
  gone = setTimeout(() => {still(); lay(to); elOf(to).animate(RISE, {id: 'page', duration: 460, easing: 'cubic-bezier(.25,1.25,.45,1)', fill: 'backwards'})}, 150);
}
// a flight home lands on the page its tile is on (game.js pageOf): turned to at once, under the flight
document.addEventListener('rq-page', e => {
  const p = e.detail; if (p === shown && p === at) return;
  still(); key(p); lay(p); cancelAnimationFrame(mrun); mrun = 0; mx = mto = KEYS[p][1]; mv = 0; mark.style.translate = `${mx * 100}% 0`;
});
const tap = (id, f) => $(id).addEventListener('click', () => {if (!free()) return; haptic(6); f($(id))});
tap('tabBox', () => {note('close'); go('box')});
tap('tabSet', () => {note('open'); go('set')});
tap('tabMarks', () => {note('open'); go('marks')});
tap('bookKey', el => document.dispatchEvent(new CustomEvent('rq-book', {detail: el})));
tap('tabBoard', el => {fly(); document.dispatchEvent(new CustomEvent('rq-duel', {detail: el}))});
addEventListener('keydown', e => {if (e.key === 'Escape' && at !== 'box' && free() && !document.querySelector('.log-dim.open')) go('box')});
