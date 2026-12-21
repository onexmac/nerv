// One Three.js for the whole game (Marcos, 21 Dec, on Red Chess in eva01: "WARNING: Multiple instances of Three.js
// being imported."): the 3D scene (build-scene.mjs) and Hunny's book (build-curl.mjs) each carried their own copy, the
// book the portal's r160 and the scene r187, two downloads and two copies running side by side. Now three r187 is
// bundled once into public/kit/red-queen/three.js and both bundles import it from there:
//   bare 'three' stays outside the bundle as './three.js' (the bundles sit beside it); 'three/examples/...' are
//   bundled from r187 as before, their own imports of 'three' going out to the same file.
import path from "node:path";
export const prefix = process.env.RQ_BUILD || "/tmp/rq-build";
export const sharedThree = { name: "shared-three", setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: "./three.js", external: true }));
  b.onResolve({ filter: /^three\// }, (a) => ({ path: path.join(prefix, "node_modules", a.path) }));
} };
export const buildThree = (esbuild) => esbuild.build({
  stdin: { contents: "export * from 'three';", resolveDir: prefix, loader: "js" },
  bundle: true, format: "esm", minify: true, outfile: "public/kit/red-queen/three.js",
});
