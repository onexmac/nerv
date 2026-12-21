// Olde's states for the harmonics audit: a piece's sheet with its fabric open, the shop, the bag with a piece in it.
export default async function (page, check) {
  await page.tap(".od-grid .od-card");
  await page.waitForTimeout(1200);
  await page.tap(".od-sheet .od-info");
  await page.waitForTimeout(700);
  await check("piece sheet, fabric open");
  await page.tap(".od-sheet .od-size");
  await page.tap(".od-sheet .od-add");
  await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
  await page.tap('[data-tab="shop"]');
  await page.waitForTimeout(1200);
  await check("shop");
  await page.tap('[data-tab="bag"]');
  await page.waitForTimeout(1200);
  await check("bag, one piece");
}
