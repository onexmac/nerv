// TOASTD's two-finger shot, with the numbers a phone may give its fingers (an iPhone's go far below zero), a second thumb
// that lands on the bench key, and a tap a moment before the pull takes hold. A finger that lifts within a second of the shot only
// wanted the shot: he stays; later, or once the sling is turned somewhere else, he flies. One that goes back near where it began
// lets go of the sling, and may pull again; a short pull still flings. And the sword: a tap in the air, on his feet or on a wall
// draws it; a finger that rests, one that went out and back, a tap on a chain, or the second finger of a sling don't.
//   node scripts/toastd/fingers.mjs <toastd.html>
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ ...devices['iPhone 14 Pro'] })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(process.argv[2]));
  await p.waitForFunction(() => window.toastd, null, { timeout: 20000 });
  const r = await p.evaluate(async () => {
    const c = document.querySelector('.td-stage'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
    // a finger as a phone sends it: its pointer event, then its touch event
    const held = new Map();
    const say = (kind, id, x, y, el = c) => {
      const P = { start: 'pointerdown', move: 'pointermove', end: 'pointerup' }[kind], T = { start: 'touchstart', move: 'touchmove', end: 'touchend' }[kind];
      const o = held.get(id)?.target ?? el;
      o.dispatchEvent(new PointerEvent(P, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: held.size === 0, button: kind === 'move' ? -1 : 0, buttons: kind === 'end' ? 0 : 1 }));
      const t = new Touch({ identifier: id, target: o, clientX: x, clientY: y });
      if (kind === 'end') held.delete(id); else held.set(id, t);
      o.dispatchEvent(new TouchEvent(T, { touches: [...held.values()], targetTouches: [...held.values()].filter((q) => q.target === o), changedTouches: [t], bubbles: true, cancelable: true }));
    };
    const go = async (name, a, z, el, gap = 0) => {
      toastd.go(12); await wait(250);
      say('start', a, 200, 300); if (gap) { say('move', a, 196, 304); say('start', z, 330, 500, el); say('end', z, 330, 500, el); }
      for (let i = 1; i < 6; i++) { say('move', a, 200 - i * 10, 300 + i * 10); await wait(16); }
      if (!gap) { say('start', z, 330, 500, el); say('end', z, 330, 500, el); }
      await wait(30); out[name] = { shells: toastd.sim.dog.shells, aiming: toastd.sim.aim.on, bench: +document.querySelector('.td-key').getAttribute('aria-expanded') || 0 };
      await wait(1000); say('end', a, 150, 350); await wait(80); out[name].flew = !toastd.sim.dog.on;
      await wait(350);
    };
    await go('ids 1, 2', 1, 2); await go('ids 0, 1', 0, 1); await go('ids -7, -6', -7, -6); await go('ids 1870578493, -1870578493', 1870578493, -1870578493);
    await go('second thumb on the bench key', 1, 2, document.querySelector('.td-key')); await go('tap just before the pull', 1, 2, undefined, 1);
    // the sword: he's thrown up by hand, then the finger does its part
    const blade = async (name, want, act, up = true) => {
      toastd.go(12); await wait(250);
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
      toastd.go(12); await wait(250);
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
      toastd.go(12); await wait(250);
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
    // his guns: a finger that rests on him brings them out; slide and let go, or let go and tap one; and none of it is a sling or a swing
    const T = toastd, him = () => { const un = c.getBoundingClientRect().width / 360, d = T.sim.dog; return [d.x * un, (T.view.cam + T.view.h - d.y - 14) * un, un]; };
    const wheel = async (name, want, act, room = 34) => {
      T.go(room); await wait(400); const from = T.sim.dog.gun; await act(...him()); await wait(60);
      const d = T.sim.dog, got = { gun: d.gun, open: T.wheel.on, sword: d.sword >= 0 || d.hop, on: !!d.on };
      out[name] = { from, ...got, ok: got.gun === want.gun && got.open === !!want.open && !got.sword && got.on }; T.wheel.shut(); await wait(300);
    };
    const spot = (k) => { const s = T.wheel.slots[k - 1], un = c.getBoundingClientRect().width / 360, [x, y] = T.wheel.place(T.wheel.base, k - 2, 1); return [x * un, (T.view.cam + T.view.h - y) * un, s]; };
    const slide = async (x, y, X, Y) => { for (let i = 1; i < 6; i++) { say('move', 1, x + ((X - x) * i) / 5, y + ((Y - y) * i) / 5); await wait(16); } };
    await wheel('hold on him: they come out', { gun: 3, open: true }, async (x, y) => { say('start', 1, x, y); await wait(420); });
    if (1) say('end', 1, 0, 0);
    for (const k of [1, 2, 3]) await wheel(`hold, slide to ${k}, let go`, { gun: k }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(k); await slide(x, y, X, Y); say('end', 1, X, Y); });
    for (const k of [1, 2]) await wheel(`hold, only point toward ${k}, let go`, { gun: k }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(k), z = 0.45; await slide(x, y, x + (X - x) * z, y + (Y - y) * z); say('end', 1, x + (X - x) * z, y + (Y - y) * z); });
    await wheel('hold, let go: it waits for a tap', { gun: 3, open: true }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); await wait(300); });
    await wheel('and the tap takes one', { gun: 1 }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); await wait(300); const [X, Y] = spot(1); say('start', 2, X, Y); await wait(50); say('end', 2, X, Y); });
    await wheel('a tap beside them shuts it', { gun: 3 }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); await wait(300); say('start', 2, x, y + 60); await wait(50); say('end', 2, x, y + 60); });
    await wheel('out to one and back to him: nothing taken, it stays', { gun: 3, open: true }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(1); await slide(x, y, X, Y); await slide(X, Y, x, y); say('end', 1, x, y); });
    await wheel('one he hasn\'t found yet: no', { gun: 1 }, async (x, y) => { say('start', 1, x, y); await wait(420); const [X, Y] = spot(3); await slide(x, y, X, Y); say('end', 1, X, Y); if (T.wheel.on) { say('start', 2, x, y + 60); await wait(50); say('end', 2, x, y + 60); } }, 12);
    await wheel('no gun yet: no wheel', { gun: 0 }, async (x, y) => { say('start', 1, x, y); await wait(420); say('end', 1, x, y); }, 3);
    await wheel('a finger that rests away from him: no wheel', { gun: 3 }, async (x, y) => { say('start', 1, x + 120, y); await wait(420); say('end', 1, x + 120, y); });
    // a sling begun on him, pulled at once, is a sling
    { T.go(34); await wait(400); const [x, y] = him(); say('start', 1, x, y); for (let i = 1; i < 8; i++) { say('move', 1, x - i * 4, y + i * 12); await wait(16); } await wait(400); say('end', 1, x - 28, y + 84); await wait(60); out['a pull that starts on him is a sling'] = { ok: !T.sim.dog.on && !T.wheel.on && T.sim.dog.gun === 3 }; await wait(500); }
    // in the air
    { T.go(34); await wait(400); Object.assign(T.sim.dog, { on: null, hold: -1, vx: 0, vy: 900, air: 0 }); await wait(120); let [x, y] = him(); say('start', 1, x, y); await wait(420); const on = T.wheel.on; [x, y] = him(); const [X, Y] = spot(1); await slide(x, y, X, Y); say('end', 1, X, Y); await wait(50); out['in the air as well'] = { on, gun: T.sim.dog.gun, air: !T.sim.dog.on, ok: on && T.sim.dog.gun === 1 && !T.wheel.on }; await wait(400); }
    return out;
  });
  for (const k in r) { const ok = r[k].ok ?? (r[k].shells < 2 && r[k].aiming && r[k].flew); if (!ok) process.exitCode = 1; console.log(ok ? 'ok ' : 'NO ', k, JSON.stringify(r[k])); }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
