// node scripts/shooter/artifact/build.mjs <outDir>: the art page and its viewer.
// The pictures and models are private: they are put beside it by hand and never committed here.
import { buildSync } from "esbuild"; import { cpSync, mkdirSync } from "node:fs";
const out = process.argv[2], here = import.meta.dirname; if (!out) throw new Error("give an output folder");
mkdirSync(out, { recursive: true }); cpSync(`${here}/stand.html`, `${out}/index.html`); cpSync(`${here}/index.html`, `${out}/pieces.html`);
for (const n of ["turn", "stand"]) buildSync({ entryPoints: [`${here}/${n}.js`], bundle: true, minify: true, format: "iife", outfile: `${out}/${n}.js` });
