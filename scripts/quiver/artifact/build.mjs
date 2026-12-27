// Quiver as one self-contained page for a Claude artifact: the app's own stylesheet and components.
//   npm i --no-save esbuild@0.24.2      (once per session)
//   node scripts/quiver/artifact/build.mjs <outDir>
// Then preflight and publish <outDir>/quiver.html as index.html.
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const OUT = path.resolve(process.argv[2] ?? "quiver-artifact");
const APP = path.join(ROOT, "app/(quiver)/kit/quiver");
fs.mkdirSync(OUT, { recursive: true });

const css = fs.readFileSync(path.join(APP, "globals.css"), "utf8");
const fonts = /const FONTS = "([^"]+)"/.exec(fs.readFileSync(path.join(APP, "layout.tsx"), "utf8"))[1];
// the changelog rides in the page, escaped to plain ASCII, with the version it is at (docs/changelog.md, Artifacts)
const log = fs.readFileSync(path.join(APP, "CHANGELOG.md"), "utf8");
const version = (/^## (\d+\.\d+\.\d+) ·/m.exec(log) ?? [])[1] ?? "";
const ascii = (s) => JSON.stringify(s).replace(/[<\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const js = (
  await esbuild.build({
    stdin: {
      contents: `import { createRoot } from "react-dom/client"; import { Quiver } from "./components/quiver/Quiver"; createRoot(document.getElementById("quiver")!).render(<Quiver version=${JSON.stringify(version)} />);`,
      resolveDir: ROOT,
      loader: "tsx",
    },
    bundle: true, minify: true, format: "iife", write: false, target: "es2020", charset: "utf8", jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  })
).outputFiles[0].text;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>Quiver</title>
<meta name="claude:search" content="Quiver: a phone screen redrawn from an icon tool's library. A dark page with a top bar, Files and Chats, and cards of icon sets gathered in folders that fold. Sets and icons can be held and dragged from folder to folder, and tapping an animated icon plays it. A design study, not the product itself.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fonts}" rel="stylesheet">
<style>${css}</style></head>
<body><div id="quiver"></div>
<script>window.QUIVER_CHANGELOG=${ascii(log)};</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body></html>
`;
fs.writeFileSync(path.join(OUT, "quiver.html"), html);
console.log(path.join(OUT, "quiver.html"), (html.length / 1024).toFixed(0) + " KB");
