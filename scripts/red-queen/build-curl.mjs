// Hunny's page curl and Hunny's book in depth for the rulebook (rulebook.js), bundled from lib/hunny:
// node scripts/red-queen/build-curl.mjs. esbuild is kept out of package.json (see build-scene.mjs); ogl and three are
// the portal's own.
import { createRequire } from "node:module";
import path from "node:path";
const prefix = process.env.RQ_BUILD || "/tmp/rq-build";
const esbuild = createRequire(prefix + "/")("esbuild");
await esbuild.build({
  entryPoints: ["scripts/red-queen/curl.src.js"], bundle: true, format: "esm", minify: true,
  outfile: "public/kit/red-queen/curl.js",
});
// the book: cover.ts's and sheets.ts's neighbours in Hunny stood in for (book-shims.js)
const shims = {name: "shims", setup(b) {
  b.onResolve({filter: /^\.\/(pictures|snap)$/}, () => ({path: path.resolve("scripts/red-queen/book-shims.js")}));
}};
await esbuild.build({
  entryPoints: ["scripts/red-queen/book.src.js"], bundle: true, format: "esm", minify: true, plugins: [shims],
  outfile: "public/kit/red-queen/book.js",
});
console.log("public/kit/red-queen/curl.js, book.js");
