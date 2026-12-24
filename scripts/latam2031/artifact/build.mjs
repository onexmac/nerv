// LATAM 2031 as a Claude artifact, built from the app's own code, as Hunny's is (scripts/hunny/artifact/build.mjs).
//
//   npm i --no-save esbuild@0.24.2
//   node scripts/latam2031/artifact/build.mjs <outDir>
//
// It is eva01, the workshop: the version says so, and Hunny's turntable is on (spread two fingers on the book, or
// option-click it, to turn it in the hand). The site has neither.
//
// What is published: latam2031.html (as index.html), book3d.js, and everything in img/, books/ and fonts/.
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";
import { loadPopular, loadShelf, shelfParts } from "../../../lib/hunny/load.ts";
import { VEIL0 } from "../../../lib/hunny/veil0.ts";

const root = process.cwd();
const out = process.argv[2] || "out-latam2031";
const app = path.join(root, "app/(latam2031)/kit/latam2031");
const bundle = await esbuild.build({
  stdin: { contents: `import { mountLatam } from "./lib/latam2031/mount.ts";\nmountLatam(document.getElementById("latam"), window.LATAM);`, resolveDir: root, loader: "ts" },
  bundle: true, write: false, format: "iife", target: "es2020", minify: true,
  plugins: [{ name: "book3d", setup: (b) => b.onResolve({ filter: /^\.\/book3d$/ }, () => ({ path: "./book3d.js", external: true })) }],
});
const deep = await esbuild.build({ entryPoints: [path.join(root, "lib/hunny/book3d.ts")], bundle: true, write: false, format: "esm", target: "es2020", minify: true });
for (const d of ["img", "books", "fonts"]) fs.rmSync(path.join(out, d), { recursive: true, force: true });
fs.mkdirSync(path.join(out, "books"), { recursive: true });
fs.writeFileSync(path.join(out, "book3d.js"), deep.outputFiles[0].text);
fs.cpSync(path.join(root, "public/kit/latam2031/img"), path.join(out, "img"), { recursive: true });
fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
for (const f of fs.readdirSync(path.join(root, "public/kit/hunny/fonts")).filter((x) => x.endsWith(".woff2"))) fs.copyFileSync(path.join(root, "public/kit/hunny/fonts", f), path.join(out, "fonts", f));
const dir = path.join(root, "data/latam2031/book");
const books = loadShelf(dir);
const { shelf, files } = shelfParts(books, loadPopular(books, dir), {}, "books/", false);
for (const f of files) fs.writeFileSync(path.join(out, "books", f.name), f.body);
const changelog = fs.readFileSync(path.join(app, "CHANGELOG.md"), "utf8");
const version = /^## (\d+\.\d+\.\d+) ·/m.exec(changelog)?.[1] ?? "";
const css = fs.readFileSync(path.join(root, "app/(hunny)/kit/hunny/hunny.css"), "utf8") + fs.readFileSync(path.join(app, "latam.css"), "utf8");
const fonts = /const FONTS =\s*"([^"]+)"/.exec(fs.readFileSync(path.join(app, "layout.tsx"), "utf8"))[1];
const payload = JSON.stringify({ shelf, base: "img/", fonts: "fonts/", version: `${version} · eva01`, changelog, bench: true }).replace(/</g, "\\u003c");
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000"><title>LATAM 2031 eva01</title>
<meta name="claude:search" content="LATAM 2031, eva01: a red clothbound 3D book that opens. A story in letters between two cousins, one in Costa Rica and one in Guadalajara, from 2026 to 2031, about AI reaching Latin America, in English and Spanish. Under the book, yearly figures and a timeline. Fiction.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}">
<style>${css}</style></head><body class="latam"><script>${VEIL0}</script><div id="latam"></div>
<script>window.LATAM=${payload};</script>
<script>${bundle.outputFiles[0].text}</script>
</body></html>`;
fs.writeFileSync(path.join(out, "latam2031.html"), html);
console.log(path.join(out, "latam2031.html"), (html.length / 1024).toFixed(0) + " KB");
