// Every Red Chess game, recorded (Marcos, 22 Dec: "Just in chess, I want all games recorded (that way we can replay great
// games and also gather data on how real players play besides the bug we can find)"). One document per game in the
// artifact's database, chess/<id>: the time control, every move with both clocks and how long it was thought over, every
// touch on the screen (where, on what, whose turn, how far the board had turned), each clock tap and when the board came
// to rest after it, the draw offers and how the game ended.
// Claude reads them from the chat, to replay a game or to see how people play. Nothing is kept outside Claude (magi0s),
// and How to chess, being lessons, is not recorded.
let db = null, cur = null, t0 = 0, chain = Promise.resolve(), dirty = false;
(async () => {try {db = await window.claude?.use?.('db') || null} catch {db = null}})();
const now = () => Math.round(performance.now() - t0);
export const on = () => !!cur;
export function begin(start, clock) {
  if (cur && cur.moves.length) end({left: 'new game'});
  t0 = performance.now();
  cur = {id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(),
    screen: [innerWidth, innerHeight, devicePixelRatio || 1], clock, start, result: 'playing', moves: [], events: [], taps: []};
}
export function clock(c) {if (cur) cur.clock = c}
// a touch: [ms since the game was laid out, 'd' down | 'u' up, x and y as fractions of the screen, what it hit, square
// (or -1), whose turn, the board's turn (0 white's view, 1 black's)]
export function tap(kind, x, y, what, cell, mover, view) {
  if (!cur) return;
  cur.taps.push([now(), kind, +(x / innerWidth).toFixed(3), +(y / innerHeight).toFixed(3), what, cell, mover, +view.toFixed(2)]);
  dirty = true;
}
export function event(kind, extra = {}) {if (!cur) return; cur.events.push({t: now(), kind, ...extra}); save()}
export function move(m) {if (!cur) return; cur.moves.push({t: now(), ...m}); save()}
export function end(r) {
  if (!cur) return;
  cur.result = r; cur.ended = new Date().toISOString(); cur.t = now();
  save(true); cur = null;
}
function save(force = false) {
  if (!db || !cur || (!force && !cur.moves.length && !cur.events.length)) return;
  if (!cur.moves.length && force && !cur.events.some(e => e.kind === 'start')) return;   // laid out and never played
  const id = cur.id, doc = JSON.parse(JSON.stringify(cur)); dirty = false;
  chain = chain.then(() => db.doc('chess/' + id).set(doc)).catch(() => {});
}
// the touches since the last move are kept when the page is put away
addEventListener('visibilitychange', () => {if (document.visibilityState === 'hidden' && dirty) save()});
addEventListener('pagehide', () => {if (dirty) save()});
