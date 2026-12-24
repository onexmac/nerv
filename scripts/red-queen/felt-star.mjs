// The win card's star (Marcos, 22 Dec: "Can we try the red beveled red felp for the big stars after a puzzle?"): a cushion
// wrapped in the red square's own cloth, rendered with the game's scene, its felt, its lights and its room, not painted.
//   node scripts/red-queen/felt-star.mjs <eva05 build>     (artifact/build.mjs <dir> eva05 first; three and esbuild as build-scene.mjs)
// writes public/kit/red-queen/stars/{light,dark}.webp, a strip of FRAMES pictures of the star turned a step further each:
// it turns as it comes in, and the light has to stay where the window is. The render's code is added here, to a copy of the
// scene, so the game never carries it.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { prefix, sharedThree } from "./three-shared.mjs";
const esbuild = createRequire(prefix + "/")("esbuild"), { chromium } = createRequire(import.meta.url)("playwright");
const dir = process.argv[2]; if (!dir || !fs.existsSync(path.join(dir, "scene3d.js"))) throw new Error("usage: felt-star.mjs <eva05 build>");
export const PX = 168, FROM = -72, STEP = 6, FRAMES = 15;
const star = `
import {mergeVertices, toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
window.__rqStar = ({px, from, step, frames}) => {
  // five fat arms with round ends, a cell across, on the pocket's square
  const cx = -FIELD / 2 + 1.5 * S, cz = -DEPTH / 2 + 4.5 * S, bv = .1, R = S * .5 - .012 - bv * .35, r = R * .53, sh = new THREE.Shape(), P = [];
  for (let i = 0; i < 10; i++) {const a = Math.PI / 2 + i * Math.PI / 5, l = i % 2 ? r : R; P.push([Math.cos(a) * l, Math.sin(a) * l - .02])}
  const at = (a, b, d) => {const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]};
  P.forEach((p, i) => {const d = i % 2 ? .05 : .085, a = at(p, P[(i + 9) % 10], d), b = at(p, P[(i + 1) % 10], d); if (i) sh.lineTo(...a); else sh.moveTo(...a); sh.quadraticCurveTo(...p, ...b)}); sh.closePath();
  let g = new THREE.ExtrudeGeometry(sh, {depth: .02, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 14, curveSegments: 14});
  g.rotateX(-Math.PI / 2); g.computeBoundingBox(); g.translate(0, -g.boundingBox.max.y, 0); g = toCreasedNormals(g, 1); boxUV(g, KW);
  const m = new THREE.Mesh(g, mats.red); m.position.set(cx, 0, cz);
  const keep = scene.children.map(o => [o, o.visible]); for (const o of scene.children) if (!o.isLight) o.visible = false;
  scene.add(m); scene.environment = rUnder.env; BU.carveOn.value = 0; BU.reflOn.value = 0; BU.wt.value = -1; glowU.gg.value = 0;
  BU.field.value.set(4, 5, -FIELD / 2, -DEPTH / 2); for (let i = 0; i < MK; i++) {BU.mk.value[i].set(0, 0, 0, 0); BU.mk2.value[i].set(0, 0, 0, 0)}
  mats.red.colorWrite = mats.red.depthWrite = true; sun.position.copy(windowAt(weights(0, 0)));
  const h = S / 2, cam = new THREE.OrthographicCamera(-h, h, h, -h, .1, 20), Y = new THREE.Vector3(0, 1, 0), lights = [sun, fill, rim], was = lights.map(l => l.position.clone()), env0 = scene.environmentRotation.y;
  const pr = rUnder.getPixelRatio(), out = document.createElement('canvas'); out.width = px * frames; out.height = px; const x = out.getContext('2d'); x.imageSmoothingQuality = 'high';
  rUnder.setPixelRatio(1); rUnder.setSize(px * 4, px * 4, false); rUnder.setClearColor(0, 0); rUnder.autoClear = true;
  // the eye and the light turn round the star, not the star: its cloth is laid in the scene
  for (let i = 0; i < frames; i++) {
    const a = (from + i * step) * Math.PI / 180;
    lights.forEach((l, k) => l.position.copy(was[k]).applyAxisAngle(Y, a)); scene.environmentRotation.y = env0 + a;
    cam.position.set(cx, 5, cz); cam.up.set(0, 0, -1).applyAxisAngle(Y, a); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
    rUnder.shadowMap.needsUpdate = true; rUnder.setRenderTarget(null); rUnder.render(scene, cam); x.drawImage(rUnder.domElement, i * px, 0, px, px);
  }
  lights.forEach((l, k) => l.position.copy(was[k])); scene.environmentRotation.y = env0; scene.remove(m); for (const [o, v] of keep) o.visible = v; rUnder.setPixelRatio(pr); sDirty = 4;
  return out.toDataURL('image/webp', .9);
};`;
const S3 = "scripts/red-queen/scene3d.src.js", built = await esbuild.build({ stdin: { contents: fs.readFileSync(S3, "utf8") + star, resolveDir: "scripts/red-queen", sourcefile: S3 }, bundle: true, format: "esm", external: ["./assets3d.js"], plugins: [sharedThree], write: false });
const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => {
  const f = path.join(dir, path.normalize(decodeURIComponent(q.url.split("?")[0])).replace(/\/$/, "/index.html"));
  if (/scene3d\.js$/.test(f)) { r.setHeader("content-type", "text/javascript"); return r.end(built.outputFiles[0].text); }
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader("content-type", type[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((k) => srv.once("listening", k));
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
fs.mkdirSync("public/kit/red-queen/stars", { recursive: true });
await Promise.all(["light", "dark"].map(async (c) => {
  const pg = await b.newPage({ viewport: { width: 200, height: 300 }, colorScheme: c }); pg.on("pageerror", (e) => console.log(c, e.message));
  // in the dark a brighter cloth than the board's, to stand by the red key under it; the nap a little coarser than on the board: the star is a third of a square's size on the screen
  await pg.goto(`http://localhost:${srv.address().port}/?fnx=${process.env.NAP || 64}&fny=${(process.env.NAP || 64) * .77}&fnk=${process.env.NK || .5}&fgr=${process.env.GR || .55}${c === "dark" ? "&fk=.68" : ""}`);
  await pg.waitForFunction(() => window.__rqStudio && window.__rqStar, null, { timeout: 50000 });
  const url = await pg.evaluate((o) => window.__rqStar(o), { px: PX, from: FROM, step: STEP, frames: FRAMES });
  const buf = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(`public/kit/red-queen/stars/${c}.webp`, buf); console.log(c, buf.length);
}));
await b.close(); srv.close();
