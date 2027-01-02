// The picture the way in ends on (lib/toastd/intro.ts, `SHOT`): the first room, with nothing over it, a second after he came in. The film is
// made to end on it, so when the first room or his stance changes, this is taken again and the film's end with it.
//   node scripts/toastd/last.mjs <toastd.html> <out.png>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ ...devices["iPhone 14 Pro"], viewport: { width: 420, height: 790 }, deviceScaleFactor: 3 })).newPage();
await p.goto("file://" + path.resolve(process.argv[2])); await p.waitForFunction(() => window.toastd, null, { timeout: 60000 });
const r = await p.evaluate(() => { const T = window.toastd; T.hold(true); T.go(0); for (let i = 0; i < 61; i++) T.step(1 / 60); T.render(); const c = document.querySelector(".td-stage"); return { url: c.toDataURL("image/png"), wide: c.width, high: c.height, h: T.view.h, foot: T.view.cam }; });
fs.writeFileSync(process.argv[3], Buffer.from(r.url.split(",")[1], "base64")); delete r.url; console.log(r); await b.close();
