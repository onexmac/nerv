// Meadow as a Claude artifact, from this repo's own files: node scripts/meadow/artifact/build.mjs <out>
// Copies public/kit/meadow into <out>, with the version on <html data-version> and the changelog in the page
// (window.MEADOW_CHANGELOG, escaped to plain ASCII), as /kit/meadow gets them from route.ts and its changelog page.
import fs from "node:fs";
import path from "node:path";

const [out] = process.argv.slice(2);
if (!out) throw new Error("usage: build.mjs <out>");
const src = "public/kit/meadow", dir = "app/(meadow)/kit/meadow";
fs.mkdirSync(out, { recursive: true });
fs.cpSync(src, out, { recursive: true });
const log = fs.readFileSync(path.join(dir, "CHANGELOG.md"), "utf8");
const version = (/^## (\d+\.\d+\.\d+) ·/m.exec(log) || [])[1] || "";
const ascii = JSON.stringify(log).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")).replace(/<\//g, "<\\/");
const html = fs.readFileSync(path.join(src, "index.html"), "utf8")
  .replace('<html lang="en">', `<html lang="en" data-version="${version}">`)
  .replace("<head>", () => `<head><script>window.MEADOW_CHANGELOG=${ascii}</script>`);
fs.writeFileSync(path.join(out, "index.html"), html);
console.log(`meadow ${version} -> ${out}`);
