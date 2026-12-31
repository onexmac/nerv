// Meadow's states for the harmonics audit: the list of changes open, and an entry of it unfolded.
// The scene is held still first: without a graphics card its drawing leaves the page no time for anything else.
export default async function states(page, check) {
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.locator(".ver").evaluate((b) => b.click());
  await page.waitForTimeout(1500);
  await check("changes");
  await page.locator("button.line").first().evaluate((b) => b.click());
  await page.waitForTimeout(800);
  await check("entry open");
  await page.locator(".log-close").evaluate((b) => b.focus());
  await check("key focused");
}
