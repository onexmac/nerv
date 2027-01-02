// The way from the title into the tower (lib/toastd/intro.ts), by finger, in a phone's browser: a tap starts the film, it runs to its end
// and gives way to a game that stands as its last picture shows it; a tap in the middle of it ends it and is no swing of the sword; and a
// pull in the middle of it is already his first sling.
//   node scripts/toastd/intro.mjs <the lab's folder: toastd.html with its films beside it> [late | film], half of it at a time
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright"), dir = path.resolve(process.argv[2]), kind = { html: "text/html", mp4: "video/mp4", mp3: "audio/mpeg" };
const srv = http.createServer((q, r) => { const f = path.join(dir, path.normalize(q.url.split("?")[0])); if (!f.startsWith(dir) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": kind[f.split(".").pop()] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), W = 420, H = 790;
let bad = 0; const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", name, more); };
const page = async () => { const p = await (await b.newContext({ ...devices["iPhone 14 Pro"], viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage(); p.on("pageerror", (e) => ok("no errors", false, e.message)); await p.goto(`http://localhost:${srv.address().port}/toastd.html`); await p.waitForFunction(() => window.toastd?.intro?.ready, null, { timeout: 60000 }); await p.waitForTimeout(300); return p; };
const st = (p) => p.evaluate(() => { const { intro: i, card: c, sim: s } = window.toastd; return { on: i.on, covers: i.covers, at: +i.at.toFixed(2), long: +(document.querySelector(".td-intro video").duration || 0).toFixed(2), away: c.away, lent: c.lent, up: c.up, says: c.says, room: s.room, x: +s.dog.x.toFixed(1), y: +s.dog.y.toFixed(1), stands: s.dog.on, sword: s.dog.sword, aim: s.aim.on }; });
const touch = (p, type, x, y) => p.evaluate(([type, x, y]) => { const c = document.querySelector(".td-stage"), t = new Touch({ identifier: 7, target: c, clientX: x, clientY: y }); c.dispatchEvent(new TouchEvent(`touch${type}`, { bubbles: true, cancelable: true, touches: type === "end" ? [] : [t], targetTouches: type === "end" ? [] : [t], changedTouches: [t] })); }, [type, x, y]);
await Promise.all([async () => {
  const p = await page(); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(350); const a = await st(p);
  ok("a tap on the title starts the film, behind the letters", a.on && a.covers && !a.away && a.lent && a.up === "home", JSON.stringify(a));
  await p.waitForFunction(() => window.toastd.intro.since > 0.5, null, { timeout: 20000 }); const c = await st(p);
  ok("the blow takes the page away", c.on && c.away && !c.lent && c.up === "bar", JSON.stringify(c));
  await p.waitForFunction(() => !window.toastd.intro.on, null, { timeout: 45000 }); const z = await st(p); await p.waitForTimeout(1500); const e = await st(p);
  ok("it runs to its end by itself", z.at > z.long - 0.6, `${z.at} s`); ok("and there he stands, in the first room, with the words over him", e.stands === "floor" && !e.room && e.x === a.x && e.up === "bar" && !e.away && !!e.says, JSON.stringify(e));
  ok("the game is its own size again", await p.evaluate(() => !document.querySelector(".td-stage").style.transform && document.querySelector(".td-intro").hidden));
}, async () => {
  const p = await page(); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(1500); const a = await st(p); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(120); const e = await st(p); await p.waitForTimeout(900); const z = await st(p);
  ok("a tap in the middle ends it", a.on && !e.on && !e.covers, `at ${e.at} s`); ok("and is no swing of the sword", e.sword < 0 && z.sword < 0 && z.stands === "floor");
}, async () => {
  const p = await page(); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(400); const a = await st(p); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(1600); const e = await st(p);
  ok("a tap while the letters still stand ends it too, and the page goes up", a.lent && !e.on && !e.lent && !e.away && e.up === "bar" && e.stands === "floor" && !!e.says, JSON.stringify(e));
}, async () => {
  const p = await page(); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(1500); await touch(p, "start", 200, 400); for (let i = 1; i < 8; i++) { await touch(p, "move", 200 - i * 5, 400 + i * 14); await p.waitForTimeout(16); } await p.waitForTimeout(150); const e = await st(p); await touch(p, "end", 165, 498); await p.waitForTimeout(150); const z = await st(p);
  ok("a pull in the middle is his first sling", !e.on && e.aim && z.y > 30 && !z.stands, JSON.stringify(z));
}, async () => {
  // the film comes late: a tap waits for it with the letters filling, and a second one goes on without it
  const late = async (ms) => { const p = await (await b.newContext({ ...devices["iPhone 14 Pro"], viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage(); await p.route("**/intro.mp4", async (r) => { await new Promise((f) => setTimeout(f, ms)); await r.continue().catch(() => {}); }); await p.goto(`http://localhost:${srv.address().port}/toastd.html`); await p.waitForFunction(() => !!window.toastd?.intro, null, { timeout: 30000 }); await p.waitForTimeout(300); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(400); return p; };
  const pale = (p) => p.evaluate(() => [...document.querySelectorAll(".td-pale")].filter((q) => !q.dataset.on).length);
  await Promise.all([async () => { const p = await late(9000), n = await pale(p), a = await st(p); await p.waitForFunction(() => window.toastd.intro.on, null, { timeout: 40000 }); ok("a tap before the film is here waits for it, its letters pale, and it starts by itself", !a.on && a.up === "home" && n === 6 && !(await pale(p)), `${n} pale`); },
    async () => { const p = await late(30000); await p.touchscreen.tap(W / 2, H / 2); await p.waitForTimeout(500); const e = await st(p); ok("a second tap goes on without it", !e.on && e.up === "bar" && !(await pale(p)) && !!e.says, JSON.stringify(e)); }].map((f) => f()));
}].filter((_, i) => !process.argv[3] || (process.argv[3] === "late") === (i === 4)).map((f) => f()));
await b.close(); srv.close(); process.exitCode = bad ? 1 : 0;
