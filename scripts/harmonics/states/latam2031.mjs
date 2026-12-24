// LATAM 2031's states for the harmonics audit: a year picked, the settings over the page, the book open, its contents.
export default async function (page, check) {
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.querySelector(".lt-figs").scrollIntoView());
  await page.tap(".lt-years button:nth-of-type(4)");
  await page.waitForTimeout(900);
  await check("figures, 2028");
  await page.evaluate(() => (document.querySelector(".hb-lib").scrollTop = 0));
  await page.tap(".hb-bar .key:nth-of-type(1)");
  await page.waitForTimeout(900);
  await check("settings");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  await page.evaluate(() => document.querySelector(".lt-events button").click());
  await page.waitForTimeout(2500);
  await check("a letter");
  await page.tap(".hb-bar .burger");
  await page.waitForTimeout(900);
  await check("contents");
}
