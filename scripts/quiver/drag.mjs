// A finger, for the checks: holds what `from` names until it comes up, carries it over `to` and leaves it there; `drop()`
// lets go. Real touches (CDP), so scrolling and the page's touch-action take part. An icon is aimed by its box, 62 px up.
export async function drag(page, from, to, { icon = false, hold = 260, steps = 14 } = {}) {
  const cdp = await page.context().newCDPSession(page);
  const at = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + Math.min(b.height / 2, 26) }; };
  const send = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
  const a = await at(from);
  let now = a;
  await send("touchStart", a);
  await page.waitForTimeout(hold);
  const go = async (sel, n = steps) => {
    const t = typeof sel === "string" ? await at(sel) : sel;
    const b = { x: t.x, y: t.y + (icon && typeof sel === "string" ? 62 : 0) }, s = now;
    for (let i = 1; i <= n; i++) { now = { x: s.x + ((b.x - s.x) * i) / n, y: s.y + ((b.y - s.y) * i) / n }; await send("touchMove", now); await page.waitForTimeout(16); }
    await page.waitForTimeout(450);
  };
  if (to) await go(to);
  return { go, drop: () => send("touchEnd") };
}
