// TOASTD's two-finger shot, with the numbers a phone may give its fingers (an iPhone's go far below zero), a second thumb
// that lands on the bench key, and a tap a moment before the pull takes hold.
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
      toastd.sim.jump(-1); await wait(250);
      say('start', a, 200, 300); if (gap) { say('move', a, 196, 304); say('start', z, 330, 500, el); say('end', z, 330, 500, el); }
      for (let i = 1; i < 6; i++) { say('move', a, 200 - i * 10, 300 + i * 10); await wait(16); }
      if (!gap) { say('start', z, 330, 500, el); say('end', z, 330, 500, el); }
      await wait(30); out[name] = { shells: toastd.sim.dog.shells, aiming: toastd.sim.aim.on, bench: +document.querySelector('.td-key').getAttribute('aria-expanded') || 0 };
      await wait(60); say('end', a, 150, 350); await wait(80); out[name].flew = !toastd.sim.dog.on;
      await wait(900);
    };
    await go('ids 1, 2', 1, 2); await go('ids 0, 1', 0, 1); await go('ids -7, -6', -7, -6); await go('ids 1870578493, -1870578493', 1870578493, -1870578493);
    await go('second thumb on the bench key', 1, 2, document.querySelector('.td-key')); await go('tap just before the pull', 1, 2, undefined, 1);
    return out;
  });
  for (const k in r) if (!(r[k].shells < 2 && r[k].aiming && r[k].flew)) process.exitCode = 1;
  for (const k in r) console.log(r[k].shells < 2 && r[k].aiming && r[k].flew ? 'ok ' : 'NO ', k, JSON.stringify(r[k]));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
