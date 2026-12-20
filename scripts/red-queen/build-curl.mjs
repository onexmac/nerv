// Hunny's page curl for the rulebook (rulebook.js), bundled from lib/hunny: node scripts/red-queen/build-curl.mjs
// esbuild is kept out of package.json (see build-scene.mjs); ogl is the portal's own.
import { createRequire } from "node:module";
const prefix = process.env.RQ_BUILD || "/tmp/rq-build";
const esbuild = createRequire(prefix + "/")("esbuild");
await esbuild.build({
  entryPoints: ["scripts/red-queen/curl.src.js"], bundle: true, format: "esm", minify: true,
  outfile: "public/kit/red-queen/curl.js",
});
console.log("public/kit/red-queen/curl.js");
