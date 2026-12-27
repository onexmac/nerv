// Quiver's states for the harmonics audit: the folder minimized.
export default async function states(page, check) {
  await page.tap(".qv-min");
  await page.waitForTimeout(1200);
  await check("folder minimized");
}
