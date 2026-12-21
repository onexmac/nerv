// Olde as one self-contained page for a Claude artifact: the app's own stylesheet and script (motion bundled in).
//   npm i --no-save esbuild@0.24.2      (once per session)
//   node scripts/olde/artifact/build.mjs <outDir>
// Then preflight and publish <outDir>/olde.html.
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const OUT = path.resolve(process.argv[2] ?? "olde-artifact");
const APP = path.join(ROOT, "app/(olde)/kit/olde");
fs.mkdirSync(OUT, { recursive: true });

const css = fs.readFileSync(path.join(APP, "globals.css"), "utf8");
const js = (
  await esbuild.build({
    stdin: {
      contents: `import { mountOlde } from "./components/olde/mount"; mountOlde(document.getElementById("olde"), { bench: true });`,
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
<meta name="claude:search" content="Olde, an editorial menswear shop that gathers old-money houses under one roof, like a department store. Browse looks laid flat, a shop grid by category and house, an index of eleven makers, and a bag. Each piece opens as a sheet with sizes, and an info key shows its fabric, origin and branding. Racing green, paper and ink, Bodoni type, garments drawn as flat lays.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&family=Inter:wght@400;500&family=Inter+Tight:wght@300;400;500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<style>${css}</style></head>
<body><div id="olde"></div>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body></html>
`;
fs.writeFileSync(path.join(OUT, "olde.html"), html);
console.log(path.join(OUT, "olde.html"), (html.length / 1024).toFixed(0) + " KB");
