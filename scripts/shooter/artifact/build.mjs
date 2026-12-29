// node scripts/shooter/artifact/build.mjs <outDir>: the 3D scene (index), and the earlier pages beside it.
// The pictures and models are private: they are put beside it by hand and never committed here.
import { buildSync } from "esbuild"; import { cpSync, mkdirSync } from "node:fs";
const out = process.argv[2], here = import.meta.dirname; if (!out) throw new Error("give an output folder");
mkdirSync(out, { recursive: true }); for (const [a, b] of [["scene", "index"], ["film", "film"], ["stand", "stand"], ["index", "pieces"]]) cpSync(`${here}/${a}.html`, `${out}/${b}.html`);
for (const n of ["scene", "turn", "stand"]) buildSync({ entryPoints: [`${here}/${n}.js`], bundle: true, minify: true, format: "iife", outfile: `${out}/${n}.js` });
