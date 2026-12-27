// Quiver's states for the harmonics audit: a set opened out, a folder just made, one minimized, an icon on its way, the
// question it raises, and the list of changes.
import { drag } from "../../quiver/drag.mjs";

export default async function states(page, check) {
  await page.tap('[data-set="s0"] .qv-more');
  await page.waitForTimeout(1200);
  await check("set opened out");
  await page.tap('[data-set="s0"] .qv-more');
  await page.tap(".qv-new");
  await page.waitForTimeout(1200);
  await check("new folder");
  await page.tap('[data-folder="today"] .qv-min');
  await page.waitForTimeout(1200);
  await check("folder minimized");
  await page.tap('[data-folder="today"] .qv-min');
  await page.waitForTimeout(1200);
  const d = await drag(page, '[data-flow="i0-1"]', '[data-flow="i1-1"]', { icon: true });
  await check("icon carried");
  await d.drop();
  await page.waitForTimeout(1500);
  await check("the question");
  await page.tap(".qv-no");
  await page.waitForTimeout(1200);
  await page.tap(".qv-version");
  await page.waitForTimeout(1200);
  await check("changes");
}
