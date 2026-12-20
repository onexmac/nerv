// AD evals as one self-contained page for a Claude artifact: the app's own stylesheet and script, with the evals
// run here, on this checkout, as the site's build runs them.
//   npm i --no-save esbuild@0.24.2      (once per session)
//   node scripts/evals/artifact/build.mjs <outDir>
// Then publish <outDir>/evals.html.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import * as esbuild from "esbuild";
import { runEvals } from "../../../lib/evals/harness.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const OUT = path.resolve(process.argv[2] ?? "evals-artifact");
const APP = path.join(ROOT, "app/(ad-evals)/ad/evals");
fs.mkdirSync(OUT, { recursive: true });

let commit = "";
try { commit = execSync("git rev-parse HEAD", { cwd: ROOT }).toString().trim(); } catch {}
const run = runEvals(ROOT, { commit });
const css = fs.readFileSync(path.join(APP, "globals.css"), "utf8");
const logText = fs.readFileSync(path.join(APP, "CHANGELOG.md"), "utf8");
const version = (/^## (\d+\.\d+\.\d+) ·/m.exec(logText) || [])[1] ?? "";
const ascii = (s) => JSON.stringify(s).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const js = (
  await esbuild.build({
    stdin: {
      contents: `import { mountEvals } from "./components/evals/mount"; mountEvals(document.getElementById("evals"), { run: ${ascii(run)}, version: ${JSON.stringify(version)}, changelog: ${ascii(logText)} });`,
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
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>AD evals</title>
<meta name="claude:search" content="AD evals: Adelante's evals run on the portal's code. Rails suite scores per task and per app with pass and miss dots, misses open to the file and line; a permissions suite waiting on the data API; the method. Light panels on a dark frame, mono labels, technical numerals, signal green.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Chakra+Petch:wght@600;700&display=swap" rel="stylesheet">
<style>${css}</style></head>
<body><div id="evals"></div>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body></html>
`;
fs.writeFileSync(path.join(OUT, "evals.html"), html);
console.log(path.join(OUT, "evals.html"), (html.length / 1024).toFixed(0) + " KB");
