// TOASTD's two-finger shot, with the numbers a phone may give its fingers (an iPhone's go far below zero), a second thumb
// that lands on the bench key, and a tap a moment before the pull takes hold. A finger that lifts within a second of the shot only
// wanted the shot: he stays; later, or once the sling is turned somewhere else, he flies. One that goes back near where it began
// lets go of the sling, and may pull again; a short pull still flings. And the sword: a tap in the air, on his feet or on a wall
// draws it; a finger that rests, one that went out and back, a tap on a chain, or the second finger of a sling don't.
// Then the card at the head of the screen, and the home page, by finger as well.
//   node scripts/toastd/fingers.mjs <toastd.html> [1|2|3]   (one third of it: his sling and his sword; his guns and his rolls; the card)
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ ...devices['iPhone 14 Pro'] })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(process.argv[2]));
  await p.waitForFunction(() => window.toastd, null, { timeout: 20000 });
  const r = await p.evaluate(async (part) => {
    const c = document.querySelector('.td-stage'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {}, at = (name) => toastd.sim.L.rooms.findIndex((r) => r.name === name);
    // a finger as a phone sends it: its pointer event, then its touch event
    // `clock`, when it's set, is the finger's own time: how quick a slide is mustn't hang on how fast this machine draws
    const held = new Map(); let clock = 0;
    const say = (kind, id, x, y, el = c) => {
      const P = { start: 'pointerdown', move: 'pointermove', end: 'pointerup' }[kind], T = { start: 'touchstart', move: 'touchmove', end: 'touchend' }[kind];
      const o = held.get(id)?.target ?? el;
      o.dispatchEvent(new PointerEvent(P, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: held.size === 0, button: kind === 'move' ? -1 : 0, buttons: kind === 'end' ? 0 : 1 }));
      const t = new Touch({ identifier: id, target: o, clientX: x, clientY: y });
      if (kind === 'end') held.delete(id); else held.set(id, t);
      const e = new TouchEvent(T, { touches: [...held.values()], targetTouches: [...held.values()].filter((q) => q.target === o), changedTouches: [t], bubbles: true, cancelable: true });
      if (clock) Object.defineProperty(e, 'timeStamp', { value: clock });
      o.dispatchEvent(e);
    };
    const go = async (name, a, z, el, gap = 0) => {
      toastd.go(at('In order')); await wait(250);
      say('start', a, 200, 300); if (gap) { say('move', a, 196, 304); say('start', z, 330, 500, el); say('end', z, 330, 500, el); }
      for (let i = 1; i < 6; i++) { say('move', a, 200 - i * 10, 300 + i * 10); await wait(16); }
      if (!gap) { say('start', z, 330, 500, el); say('end', z, 330, 500, el); }
      await wait(30); out[name] = { shells: toastd.sim.dog.shells, aiming: toastd.sim.aim.on, bench: +document.querySelector('.td-key').getAttribute('aria-expanded') || 0 };
      await wait(1000); say('end', a, 150, 350); await wait(80); out[name].flew = !toastd.sim.dog.on;
      await wait(350);
    };
    if (!part || part === 1) {
    await go('ids 1, 2', 1, 2); await go('ids 0, 1', 0, 1); await go('ids -7, -6', -7, -6); await go('ids 1870578493, -1870578493', 1870578493, -1870578493);
    await go('second thumb on the bench key', 1, 2, document.querySelector('.td-key')); await go('tap just before the pull', 1, 2, undefined, 1);
    // the sword: he's thrown up by hand, then the finger does its part
    const blade = async (name, want, act, up = true) => {
      toastd.go(at('In order')); await wait(250);
      if (up) { const d = toastd.sim.dog; Object.assign(d, { on: null, hold: -1, vx: 0, vy: 900, air: 0 }); await wait(60); }
      await act(); const d = toastd.sim.dog, sword = d.drawn || d.hop;
      out[name] = { sword: !!sword, shells: d.shells, ok: !!sword === want.sword && d.shells === want.shells };
      await wait(350);
    };
    await blade('a tap in the air', { sword: true, shells: 2 }, async () => { say('start', 5, 200, 400); await wait(60); say('move', 5, 204, 403); say('end', 5, 204, 403); });
    await blade('an iPhone finger, far below zero', { sword: true, shells: 2 }, async () => { say('start', -1870578493, 200, 400); await wait(60); say('end', -1870578493, 200, 400); });
    await blade('a tap on the ground', { sword: true, shells: 2 }, async () => { say('start', 5, 200, 400); await wait(60); say('end', 5, 200, 400); }, false);
    await blade('a finger that rests', { sword: false, shells: 2 }, async () => { say('start', 5, 200, 400); await wait(420); say('end', 5, 200, 400); });
    await blade('second finger of a sling in the air', { sword: false, shells: 1 }, async () => { say('start', 5, 200, 400); for (let i = 1; i < 6; i++) { say('move', 5, 200 - i * 12, 400 + i * 12); await wait(16); } say('start', 6, 330, 500); say('end', 6, 330, 500); await wait(30); say('end', 5, 140, 460); });
    await blade('a finger that rests on the ground', { sword: false, shells: 2 }, async () => { say('start', 5, 200, 400); await wait(420); say('end', 5, 200, 400); }, false);
    await blade('a tap while he hangs from a wall', { sword: true, shells: 2 }, async () => { const d = toastd.sim.dog, c = toastd.sim.L.carpets.find((q) => q.on === 'left'); Object.assign(d, { x: c.x + 16.01, y: c.y + c.len / 2, on: 'left', vx: 0, vy: 0 }); d.hold = toastd.sim.under(); await wait(60); if (d.on !== 'left') throw new Error('not on the wall'); say('start', 5, 200, 400); await wait(60); say('end', 5, 200, 400); }, false);
    await blade('a finger out and back', { sword: false, shells: 2 }, async () => { say('start', 5, 200, 400); for (const y of [420, 450, 480, 450, 420, 402]) { say('move', 5, 200, y); await wait(16); } say('end', 5, 200, 402); }, false);
    // the way back: out by `far` units and then to `to` of them, down the screen
    const u = innerWidth / 360, home = async (name, flies, far, to, again = 0) => {
      toastd.go(at('In order')); await wait(250);
      const y = async (a, b) => { for (let i = 1; i < 9; i++) { say('move', 1, 200, 300 + (a + ((b - a) * i) / 8) * u); await wait(16); } };
      say('start', 1, 200, 300); await y(0, far); const out1 = toastd.sim.aim.on; await wait(200); if (to !== far) await y(far, to); const near = toastd.sim.aim.on; if (again) await y(to, again);
      say('end', 1, 200, 300 + (again || to) * u); await wait(60);
      const flew = !toastd.sim.dog.on, sword = toastd.sim.dog.sword >= 0;
      out[name] = { flew, sword, near, ok: out1 && flew === flies && !sword && (again ? !near : near === flies) }; await wait(350);
    };
    await home('a full pull, back to a fingertip from where it began: he stays', false, 110, 38); await home('back to half of it: he flies, softer', true, 110, 60);
    await home('a middling pull, nearly back: he stays', false, 60, 20); await home('a small pull, let go: he flies', true, 24, 24);
    await home('back in, and out again: he flies', true, 110, 20, 90);
    // aim, fire, and how he lets go
    const after = async (name, flies, ms, turn, times = 1, up = false) => {
      toastd.go(at('In order')); await wait(250);
      if (up) { Object.assign(toastd.sim.dog, { on: null, hold: -1, vx: 0, vy: 900, air: 0 }); await wait(60); }
      say('start', 1, 200, 300); for (let i = 1; i < 8; i++) { say('move', 1, 200 - i * 8, 300 + i * 12); await wait(16); }
      let hits = 0; const n = toastd.sim.dog.shells;
      for (let k = 0; k < times; k++) { say('start', 2, 330, 500); await wait(20); say('end', 2, 330, 500); hits++; if (k < times - 1) await wait(500); }
      // counted now: on the ground he soon has them back
      const spent = n - toastd.sim.dog.shells, t = performance.now(); if (turn) { await wait(40); say('move', 1, 250, 384); }
      while (performance.now() - t < ms - 20) await wait(5);
      say('end', 1, turn ? 250 : 144, 384);
      const sword = toastd.sim.dog.sword >= 0, q = toastd.sim.queued; await wait(60);
      const flew = up ? !!q : !toastd.sim.dog.on;
      out[name] = { flew, spent, sword, ok: flew === flies && spent === hits && !sword };
      await wait(350);
    };
    await after('fire, let go at once: he stays', false, 60); await after('fire, let go at 0.3 s: he stays', false, 300);
    await after('fire, let go at 0.7 s: he stays', false, 700); await after('fire, hold on, let go at 1 s: he flies', true, 1000); await after('fire, turn the sling, let go: he flies', true, 150, true);
    await after('fire twice, let go: he stays', false, 120, false, 2); await after('in the air, fire, let go: no sling waits', false, 100, false, 1, true);
    }
    // his guns: a finger that rests on him brings them out; slide and let go, or let go and tap one; and none of it is a sling or a swing
    const T = toastd, him = () => { const un = c.getBoundingClientRect().width / 360, d = T.sim.dog; return [d.x * un, (T.view.cam + T.view.h - d.y - 14) * un, un]; };
    const wheel = async (name, want, act, room = at('The door at the top')) => {
      T.go(room); await wait(400); const from = T.sim.dog.gun; await act(...him()); await wait(60);
      const d = T.sim.dog, got = { gun: d.gun, open: T.wheel.on, sword: d.sword >= 0 || d.hop, on: !!d.on };
      out[name] = { from, ...got, ok: got.gun === want.gun && got.open === !!want.open && !got.sword && got.on }; T.wheel.shut(); await wait(300);
    };
    const spot = (k) => { const s = T.wheel.slots[k - 1], un = c.getBoundingClientRect().width / 360, [x, y] = T.wheel.place(T.wheel.base, k - 2, 1); return [x * un, (T.view.cam + T.view.h - y) * un, s]; };
    const slide = async (x, y, X, Y) => { for (let i = 1; i < 6; i++) { say('move', 1, x + ((X - x) * i) / 5, y + ((Y - y) * i) / 5); await wait(16); } };
    if (!part || part === 2) {
    await wheel('hold on him: they come out', { gun: 3, open: true }, async (x, y) => { say('start', 1, x, y); await wait(420); });
    if (1) say('end', 1, 0, 0);
    for (const k of [1, 2, 3]) await wheel(`hold, slide to ${k}, let go`, { gun: k }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(k); await slide(x, y, X, Y); say('end', 1, X, Y); });
    for (const k of [1, 2]) await wheel(`hold, only point toward ${k}, let go`, { gun: k }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(k), z = 0.45; await slide(x, y, x + (X - x) * z, y + (Y - y) * z); say('end', 1, x + (X - x) * z, y + (Y - y) * z); });
    await wheel('hold, let go: it waits for a tap', { gun: 3, open: true }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); await wait(300); });
    await wheel('and the tap takes one', { gun: 1 }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); await wait(300); const [X, Y] = spot(1); say('start', 2, X, Y); await wait(50); say('end', 2, X, Y); });
    await wheel('a tap beside them shuts it', { gun: 3 }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); await wait(300); say('start', 2, x, y + 60); await wait(50); say('end', 2, x, y + 60); });
    await wheel('out to one and back to him: nothing taken, it stays', { gun: 3, open: true }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(1); await slide(x, y, X, Y); await slide(X, Y, x, y); say('end', 1, x, y); });
    await wheel('one he hasn\'t found yet: no', { gun: 1 }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(3); await slide(x, y, X, Y); say('end', 1, X, Y); if (T.wheel.on) { say('start', 2, x, y + 60); await wait(50); say('end', 2, x, y + 60); } }, at('In order'));
    await wheel('no gun yet: no wheel', { gun: 0 }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); }, at('Roll'));
    await wheel('a finger that rests away from him: no wheel', { gun: 3 }, async (x, y) => { say('start', 1, x + 120, y); await wait(420); say('end', 1, x + 120, y); });
    // a sling begun on him, pulled at once, is a sling
    { T.go(at('The door at the top')); await wait(400); const [x, y] = him(); say('start', 1, x, y); for (let i = 1; i < 8; i++) { say('move', 1, x - i * 4, y + i * 12); await wait(16); } await wait(400); say('end', 1, x - 28, y + 84); await wait(60); out['a pull that starts on him is a sling'] = { ok: !T.sim.dog.on && !T.wheel.on && T.sim.dog.gun === 3 }; await wait(500); }
    // in the air
    { T.go(at('The door at the top')); await wait(400); Object.assign(T.sim.dog, { on: null, hold: -1, vx: 0, vy: 900, air: 0 }); await wait(120); let [x, y] = him(); say('start', 1, x, y); await wait(420); const on = T.wheel.on; [x, y] = him(); const [X, Y] = spot(1); await slide(x, y, X, Y); say('end', 1, X, Y); await wait(50); out['in the air as well'] = { on, gun: T.sim.dog.gun, air: !T.sim.dog.on, ok: on && T.sim.dog.gun === 1 && !T.wheel.on }; await wait(400); }
    // a slide up rolls him up: off the floor at once, before the finger lifts; in the air; leaning as it leans. Slower, it's nothing;
    // beside an edge a quick one is the roll and a slow one the sling down off it. To the side as ever, and down is a sling
    const flick = async (name, want, act, d0 = null) => { T.go(at('In order')); await wait(300); if (d0) { Object.assign(T.sim.dog, d0); await wait(60); } const g = await act() ?? {}, d = T.sim.dog; out[name] = { ...g, roll: +d.roll.toFixed(2), up: d.soars, on: d.on, vx: Math.round(d.vx), ok: want(d, g) }; await wait(500); };
    const pull = async (dx, dy, ms, lift = true) => { const t = performance.now(); clock = t; say('start', 1, 200, 400); for (let i = 1; i <= 5; i++) { clock = t + (ms * i) / 5; say('move', 1, 200 + (dx * i) / 5, 400 + (dy * i) / 5); } if (lift) say('end', 1, 200 + dx, 400 + dy); clock = 0; };
    const sky = { on: null, hold: -1, vx: 0, vy: 500, air: 0 };
    await flick('a slide up on the ground: up at once, finger still down', (d) => !d.on && d.roll > 0 && d.soars, () => pull(0, -60, 70, false));
    say('end', 1, 200, 340);
    await flick('and the rest of that finger is nothing', (d, g) => !g.aim && !T.sim.queued && d.soars, async () => { await pull(0, -60, 70, false); for (let i = 1; i < 6; i++) { say('move', 1, 200, 340 + i * 30); await wait(16); } const aim = T.sim.aim.on; say('end', 1, 200, 490); return { aim }; });
    await flick('a slide up in the air', (d) => d.roll > 0 && d.soars, () => pull(0, -50, 60), sky);
    await flick('up and to the right: he leans right', (d) => d.roll > 0 && d.soars && d.under > 40, () => pull(30, -50, 60));
    await flick('a slow pull up is no roll', (d) => !d.roll && d.on === 'floor', () => pull(0, -60, 900));
    await flick('a slide to the side is the old roll', (d) => d.roll > 0 && !d.soars && d.on === 'floor', () => pull(50, -8, 70));
    await flick('a quick pull down is a sling', (d) => !d.roll && !d.on, () => pull(0, 80, 90));
    const brink = async () => { T.go(at('All of it')); await wait(300); const r = T.sim.L.rooms[at('All of it')], c = T.sim.L.carpets.find((q) => q.on === 'floor' && q.y > r.from + 100 && q.y < r.to - 60 && q.x > 60); Object.assign(T.sim.dog, { x: c.x + 14, y: c.y + 16.01, on: 'floor', vx: 0, vy: 0 }); T.sim.dog.hold = T.sim.under(); await wait(60); };
    await flick('on an edge, a quick one is the roll', (d) => d.roll > 0 && d.soars, async () => { await brink(); await pull(4, -60, 80); });
    await flick('on an edge, a slow one is the sling down off it', (d) => !d.roll && !d.on && d.vy < 0, async () => { await brink(); await pull(12, -90, 420); });
    }
    if (part && part !== 3) return out;
    // the card: a tap opens it and a tap folds it, it's pulled down and pushed up, a swipe to the right folds it, and no finger on it slings him
    const C = T.card, key = document.querySelector('.td-key'), body = document.querySelector('.td-in'), box = () => document.querySelector('.td-card').getBoundingClientRect(), menu = async (name, want, act, open = false) => {
      T.go(at('In order')); await wait(200); if (open) { T.bench(true); await wait(900); } const g = await act() ?? {}; await wait(700); out[name] = { up: C.up, tall: Math.round(box().height), aim: T.sim.aim.on, ...g, ok: C.up === want && !T.sim.aim.on && !!T.sim.dog.on && g.ok !== false }; T.bench(false); await wait(500);
    };
    const drag = async (el, x, y, X, Y, end = true) => { say('start', 1, x, y, el); for (let i = 1; i < 7; i++) { say('move', 1, x + ((X - x) * i) / 6, y + ((Y - y) * i) / 6); await wait(16); } if (end) say('end', 1, X, Y); };
    await menu('a tap on the bar opens the menu', 'menu', async () => { say('start', 1, 200, 30, key); say('end', 1, 200, 30); key.click(); });
    await menu('and a tap folds it', 'bar', async () => { say('start', 1, 200, 30, key); say('end', 1, 200, 30); key.click(); }, true);
    await menu('the bar goes along with a finger, and opens', 'menu', async () => { const was = box().height; await drag(key, 200, 30, 200, 120, false); await wait(200); const tall = box().height; say('end', 1, 200, 120); return { was: Math.round(was), with: Math.round(tall), ok: tall > was + 40 }; });
    await menu('pulled a hair, it stays a bar', 'bar', () => drag(key, 200, 30, 200, 48));
    await menu('pushed up it folds', 'bar', () => drag(body, 200, 300, 200, 200), true);
    await menu('swiped to the right it folds', 'bar', () => drag(body, 100, 300, 220, 304), true);
    await menu('pushed a little, it comes back', 'menu', () => drag(body, 200, 300, 200, 270), true);
    await menu('a finger on the tower folds it', 'bar', async () => { say('start', 1, 200, 640); say('end', 1, 200, 640); }, true);
    await menu('its scale picks a room, and Go goes there', 'bar', async () => { const q = document.querySelectorAll('.td-scale i')[9].getBoundingClientRect(), s = document.querySelector('.td-scale'); s.setPointerCapture = () => {}; say('start', 1, q.left, q.top + 5, s); say('end', 1, q.left, q.top + 5); document.querySelector('.td-go').click(); await wait(300); return { room: T.sim.room, ok: T.sim.room === 9 }; }, true);
    // the home page: a pull lifts it, letting go of the pull brings it back; a tap or a sling and the climb is on
    const page = async (name, act) => { T.home(); await wait(1500); for (let i = 0; i < 40 && (C.coming || !T.sim.dog.on); i++) await wait(100); const was = [C.up, C.coming, T.sim.room, T.sim.dog.on]; const g = await act(); out[name] = { was, up: C.up, ...g }; say('end', 1, 200, 400); await wait(300); };
    await page('home: a tap folds it up and says how', async () => { say('start', 1, 200, 400); await wait(50); say('end', 1, 200, 400); await wait(700); return { says: C.says, ok: C.up === 'bar' && !!C.says && !!T.sim.dog.on && T.sim.dog.sword < 0 }; });
    await page('home: a pull lifts it, back again it comes down', async () => { say('start', 1, 200, 400); for (let i = 1; i < 7; i++) { say('move', 1, 200, 400 + i * 16); await wait(16); } await wait(300); const up = C.up; for (let i = 6; i >= 0; i--) { say('move', 1, 200, 400 + i * 16); await wait(16); } say('end', 1, 200, 400); await wait(900); return { then: C.up, during: up, ok: up === 'bar' && C.up === 'home' && !!T.sim.dog.on }; });
    // the four dots: they open the queue, and a tap on the page or a swipe to the right only puts it away
    const Q = C.queue, dots = document.querySelector('.td-dots'), wide = () => Math.round(document.querySelector('.td-queue').getBoundingClientRect().width);
    await page('home: the dots open the queue, a tap on the page puts it away', async () => { dots.click(); await wait(700); const open = [Q.on, wide()]; say('start', 1, 200, 300); await wait(50); say('end', 1, 200, 300); await wait(700); return { open, then: [Q.on, wide()], ok: open[0] && open[1] > 300 && !Q.on && wide() < 50 && C.up === 'home' }; });
    await page('home: a swipe to the right puts the queue away and chooses nothing', async () => { dots.click(); await wait(700); const b = document.querySelector('.td-list button'), says = b.ariaLabel, at = (t, x) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 5, clientX: x, clientY: 680 })); at('pointerdown', 60); at('pointermove', 120); at('pointerup', 120); b.click(); await wait(700); return { on: Q.on, ok: !Q.on && b.ariaLabel === says && C.up === 'home' }; });
    await page('home: the first sling is his first sling', async () => { say('start', 1, 200, 400); for (let i = 1; i < 7; i++) { say('move', 1, 200 - i * 4, 400 + i * 16); await wait(16); } await wait(250); say('end', 1, 176, 496); await wait(80); const flew = !T.sim.dog.on; await wait(900); return { flew, ok: flew && C.up === 'bar' && !C.coming }; });
    return out;
  }, +process.argv[3] || 0);
  for (const k in r) { const ok = r[k].ok ?? (r[k].shells < 2 && r[k].aiming && r[k].flew); if (!ok) process.exitCode = 1; console.log(ok ? 'ok ' : 'NO ', k, JSON.stringify(r[k])); }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
