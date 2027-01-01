// TOASTD's states for the harmonics audit: the first screen, the bench open, the top of the tower.
export default async function (page, check) {
  await page.waitForFunction(() => window.toastd, null, { timeout: 30000 });
  await page.waitForTimeout(600);
  await check("title");
  await page.evaluate(() => document.querySelector(".td-dots").click());
  await page.waitForTimeout(900);
  await check("title, the queue open");
  await page.evaluate(() => document.querySelector(".td-dots").click());
  await page.evaluate(() => { toastd.hold(true); toastd.bench(true); for (let i = 0; i < 90; i++) toastd.step(1 / 60); toastd.render(); });
  await page.waitForTimeout(200);
  await check("bench open");
  await page.evaluate(() => {
    toastd.bench(false); for (let i = 0; i < 90; i++) toastd.step(1 / 60);
    const s = toastd.sim, h = s.L.hatches[s.L.hatches.length - 1];
    s.enter(s.L.rooms.length - 1); Object.assign(s.dog, { x: h.x, y: h.foot + 17, on: "floor", hold: -1 });
    for (let i = 0; i < 90; i++) toastd.step(1 / 60); toastd.render();
  });
  await page.waitForTimeout(1100);
  await check("top of the tower");
}
