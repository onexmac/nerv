// Olde's states for the harmonics audit: a piece's sheet with its fabric open, the shop for her, saved with a piece in it
// (and its picture in the tray).
export default async function (page, check) {
  await page.tap(".od-grid .od-card");
  await page.waitForTimeout(1200);
  await page.tap(".od-sheet .od-info");
  await page.waitForTimeout(700);
  await check("piece sheet, fabric open");
  await page.tap(".od-sheet .od-save");
  await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
  await page.tap('[data-for="w"]');
  await page.tap('[data-tab="shop"]');
  await page.waitForTimeout(1200);
  await check("shop, for her");
  await page.tap('[data-tab="saved"]');
  await page.waitForTimeout(1200);
  await check("saved, one piece");
}
