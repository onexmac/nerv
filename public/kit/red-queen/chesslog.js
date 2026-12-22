// Every Red Chess game played on magi0s, recorded (Marcos, 22 Dec: "Just in chess, I want all games recorded (that way
// we can replay great games and also gather data on how real players play besides the bug we can find)"; then "recorded
// games come only from magi0s"). A game is sent to the portal's games route (lib/red-queen/games.ts) as it goes and
// when it ends: the time control, every move with both clocks and how long it was thought over, every touch on the
// screen (where, on what, whose turn, how far the board had turned), each clock tap and when the board came to rest
// after it, the draw offers and how the game ended. The labs (eva01, eva02...) and How to chess send nothing.
const ON = /(^|\.)magi0s\.vercel\.app$/.test(location.hostname) && location.pathname.startsWith('/kit/red-queen');
let cur = null, t0 = 0, sent = 0, dirty = false;
const now = () => Math.round(performance.now() - t0);
export const on = () => !!cur;
export function begin(start, clock) {
  if (cur && cur.moves.length) end({left: 'new game'});
  t0 = performance.now(); sent = 0;
  cur = {id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(),
    v: document.documentElement.dataset.version || '', screen: [innerWidth, innerHeight, devicePixelRatio || 1], clock, start,
    result: 'playing', moves: [], events: [], taps: []};
}
export function clock(c) {if (cur) cur.clock = c}
// a touch: [ms since the game was laid out, 'd' down | 'u' up, x and y as fractions of the screen, what it hit, square
// (or ''), whose turn, the board's turn (0 white's view, 1 black's)]
export function tap(kind, x, y, what, cell, mover, view) {
  if (!cur) return;
  cur.taps.push([now(), kind, +(x / innerWidth).toFixed(3), +(y / innerHeight).toFixed(3), what, cell, mover, +view.toFixed(2)]);
  dirty = true;
}
export function event(kind, extra = {}) {if (!cur) return; cur.events.push({t: now(), kind, ...extra}); dirty = true; if (/^draw/.test(kind)) send()}
// sent every fourth move, so a game cut off (a phone that ends the page) loses at most a few
export function move(m) {if (!cur) return; cur.moves.push({t: now(), ...m}); dirty = true; if (cur.moves.length - sent >= 4) send()}
export function end(r) {
  if (!cur) return;
  cur.result = r; cur.ended = new Date().toISOString(); cur.t = now();
  send(); cur = null;
}
function send(beacon = false) {
  if (!ON || !cur || !cur.moves.length) return;
  sent = cur.moves.length; dirty = false;
  const body = JSON.stringify(cur);
  if (beacon && navigator.sendBeacon?.('games', new Blob([body], {type: 'text/plain'}))) return;
  fetch('games', {method: 'POST', body, keepalive: body.length < 60000, headers: {'content-type': 'text/plain'}}).catch(() => {});
}
// what was played since the last save goes when the page is put away
addEventListener('visibilitychange', () => {if (document.visibilityState === 'hidden' && dirty) send(true)});
addEventListener('pagehide', () => {if (dirty) send(true)});
