// TOASTD's eva01, or another of its labs, as one artifact, built from the repo's own code.
//
//   npm i --no-save esbuild@0.24.2
//   node scripts/toastd/artifact/build.mjs <outDir> <artDir> [eva01|eva08]     → <outDir>/toastd.html
//
// A room's ideal way up is played by scripts/toastd/route.mjs for the bench's Route, again whenever the rooms or the rules have
// changed (half a minute), and a room without one stops the build.
// <artDir> is what scripts/toastd/pack.py packed (atlas.json and its .webp files), and the title's film with the picture it starts from
// (title.mp4 and title.jpg), and the one that leads into the game, with its sound (intro.mp4, intro.mp3). The films go beside the page. The art isn't in this repo.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const OUT = path.resolve(process.argv[2] ?? "toastd-labs"), ART = path.resolve(process.argv[3] ?? "toastd-art"), LAB = process.argv[4] ?? "eva01";
fs.mkdirSync(OUT, { recursive: true });
const js = await esbuild.build({
  entryPoints: [path.join(ROOT, "scripts/toastd/artifact/entry.ts")],
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", resolveExtensions: [".ts", ".js"], nodePaths: [path.join(ROOT, "node_modules")],
});
const b64 = (f) => fs.readFileSync(f).toString("base64");
// its one face, in the page itself: Kumbh Sans (OFL), the Latin letters
const face = `@font-face{font-family:"Kumbh Sans Variable";font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${b64(path.join(ROOT, "node_modules/@fontsource-variable/kumbh-sans/files/kumbh-sans-latin-wght-normal.woff2"))}) format("woff2")}`;
const css = face + fs.readFileSync(path.join(ROOT, "lib/toastd/toastd.css"), "utf8");
const atlas = JSON.parse(fs.readFileSync(path.join(ART, "atlas.json"), "utf8"));
const img = Object.fromEntries(atlas.textures.map((t) => [t.name, `data:image/webp;base64,${b64(path.join(ART, t.name + ".webp"))}`]));
// the film's last cloud in banks, for the game to clear (dust.webp, and where each is on it: dust.json)
const dust = fs.existsSync(path.join(ART, "dust.webp")) ? { url: `data:image/webp;base64,${b64(path.join(ART, "dust.webp"))}`, at: JSON.parse(fs.readFileSync(path.join(ART, "dust.json"), "utf8")) } : undefined;
// the routes, as they are with these rooms and these rules
const sha = (...f) => f.reduce((h, q) => h.update(fs.readFileSync(q)), createHash("sha1")).digest("hex"), inRepo = (f) => path.join(ROOT, f);
const kept = path.join(OUT, "routes.json"), key = sha(...["lib/toastd/sections.ts", "lib/toastd/level.ts", "lib/toastd/sim.ts", "scripts/toastd/play.mjs", "scripts/toastd/route.mjs"].map(inRepo), path.join(ART, "atlas.json"));
if (!fs.existsSync(kept) || JSON.parse(fs.readFileSync(kept, "utf8")).key !== key) {
  const raw = path.join(OUT, "routes.raw.json");
  execFileSync(process.execPath, [inRepo("scripts/toastd/route.mjs"), path.join(ART, "atlas.json"), "all", raw], { stdio: ["ignore", "ignore", "inherit"] });
  const legs = JSON.parse(fs.readFileSync(raw, "utf8")).map(({ steps }) => steps.map(({ how, start, at, deg, a, pts, marks, shots }) => ({ how, from: start, to: at, ...(deg ? { deg } : {}), ...(a !== undefined ? { a } : {}), ...(pts?.length ? { pts } : {}), ...(marks?.length ? { marks } : {}), ...(shots ? { shots } : {}) })));
  fs.writeFileSync(kept, JSON.stringify({ key, legs })); fs.rmSync(raw);
}
const { legs } = JSON.parse(fs.readFileSync(kept, "utf8"));
// which build a play log came from: the day it was made and what is in it
const build = `${LAB}-${new Date(Date.now() - 6 * 36e5).toISOString().slice(5, 16).replace(/[-:]/g, "").replace("T", "-")}-${createHash("sha1").update(js.outputFiles[0].text + css + JSON.stringify([atlas, legs])).digest("hex").slice(0, 6)}`;
const page = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>TOASTD</title>
<meta name="claude:search" content="A vertical action platformer drawn like a hand-painted film: a border collie in a long tech-punk coat is slung from wall to wall up a ship, a station and a fortress. Pull back anywhere to aim, let go to fly, tap with another finger to fire, hold a finger on him to change guns. Twenty-nine rooms, each one a small puzzle that teaches the next.">
<style>html,body{margin:0;background:#000}${css}</style>
<body>
<script>window.TD_BUILD=${JSON.stringify(build)};window.TD_ROUTE=${JSON.stringify(legs)};window.TD_DUST=${JSON.stringify(dust) ?? "undefined"};window.TD_STILL="data:image/jpeg;base64,${b64(path.join(ART, "title.jpg"))}";</script>
<script>${js.outputFiles[0].text.replace(/<\/script/g, "<\\/script")}</script>
<script type="application/json" id="tdArt">${JSON.stringify({ atlas, img }).replace(/</g, "\\u003c")}</script>
</body>
</html>
`;
const file = path.join(OUT, "toastd.html");
fs.writeFileSync(file, page);
for (const f of ["title.mp4", "intro.mp4", "intro.mp3"]) if (fs.existsSync(path.join(ART, f))) fs.copyFileSync(path.join(ART, f), path.join(OUT, f));
console.log(file, build, Math.round(page.length / 1024) + " KB");
