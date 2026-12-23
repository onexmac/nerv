// Red Queen is a plain page, so it carries its own build of the shared frame (components/vvv/plain.ts) as vvv.js.
// Run it after any change to components/vvv, or Red Queen keeps the old frame: node scripts/red-queen/build-vvv.mjs
import { buildSync } from "esbuild";

buildSync({
  entryPoints: ["components/vvv/plain.ts"], outfile: "public/kit/red-queen/vvv.js",
  bundle: true, minify: true, format: "iife", globalName: "VVV", target: "es2019", legalComments: "none",
});
