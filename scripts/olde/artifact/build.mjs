// Olde as one self-contained page for a Claude artifact: the app's own stylesheet and script (motion bundled in).
//   npm i --no-save esbuild@0.24.2      (once per session)
//   node scripts/olde/artifact/build.mjs <outDir>
// Then preflight and publish <outDir>/olde.html as index.html, with every file in <outDir>/photos/ beside it (the
// houses' photographs, copied from public/kit/olde/photos).
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const OUT = path.resolve(process.argv[2] ?? "olde-artifact");
const APP = path.join(ROOT, "app/(olde)/kit/olde");
fs.mkdirSync(OUT, { recursive: true });

const css = fs.readFileSync(path.join(APP, "globals.css"), "utf8");
// the changelog rides in the page, escaped to plain ASCII, with the version it is at (docs/changelog.md, Artifacts)
const log = fs.readFileSync(path.join(APP, "CHANGELOG.md"), "utf8");
const version = (/^## (\d+\.\d+\.\d+) ·/m.exec(log) ?? [])[1] ?? "";
const ascii = (t) => JSON.stringify(t).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")).replace(/</g, "\\u003c");
const js = (
  await esbuild.build({
    stdin: {
      contents: `import { mountOlde } from "./components/olde/mount"; mountOlde(document.getElementById("olde"), { photos: "photos/", version: ${JSON.stringify(version)} });`,
      resolveDir: ROOT,
      loader: "ts",
    },
    bundle: true,
    minify: true,
    format: "iife",
    write: false,
    target: "es2020",
    charset: "utf8",
  })
).outputFiles[0].text;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>Olde</title>
<meta name="claude:search" content="Olde, an editorial catalogue of old-money houses under one roof, for men and women: looks, a shop by shelf and house, an index of the makers, and a saved list. It sells nothing; each piece links to its house to buy. An info key shows its fabric. Racing green, paper and ink, Jost type, the houses’ own photographs.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<style>${css}</style></head>
<body><div id="olde"></div>
<script>window.OLDE_CHANGELOG=${ascii(log)};</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body></html>
`;
fs.writeFileSync(path.join(OUT, "olde.html"), html);
const PHOTOS = path.join(ROOT, "public/kit/olde/photos");
fs.rmSync(path.join(OUT, "photos"), { recursive: true, force: true });
fs.cpSync(PHOTOS, path.join(OUT, "photos"), { recursive: true });
console.log(path.join(OUT, "olde.html"), (html.length / 1024).toFixed(0) + " KB");
