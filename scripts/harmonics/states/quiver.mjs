// Quiver's states for the harmonics audit: a folder just made, then the first of the library's minimized.
export default async function states(page, check) {
  await page.tap(".qv-new");
  await page.waitForTimeout(1200);
  await check("new folder");
  await page.tap(".qv-slot:nth-of-type(2) .qv-min");
  await page.waitForTimeout(1200);
  await check("folder minimized");
}
