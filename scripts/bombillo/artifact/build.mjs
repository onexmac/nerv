// Etiquetas AD as one self-contained page for a Claude artifact, from the app's own file.
//   node scripts/bombillo/artifact/build.mjs <outDir> [eva01]
// The app (bombillo.html: its version, its list of changes, and the speed switch) or, with eva01, the lab as it is.
import fs from "node:fs";
import path from "node:path";
import { artifactPage } from "../../../lib/bombillo/page.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const APP = path.join(ROOT, "app/(bombillo)/ad/bombillo");
const OUT = path.resolve(process.argv[2] ?? "bombillo-artifact");
const html = fs.readFileSync(path.join(APP, "bombillo.html"), "utf8");
const log = fs.readFileSync(path.join(APP, "CHANGELOG.md"), "utf8");
const version = (/^## (\d+\.\d+\.\d+) ·/m.exec(log) || [])[1] ?? "";
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "bombillo.html"), process.argv[3] === "eva01" ? html : artifactPage(html, version, log));
console.log(path.join(OUT, "bombillo.html"));
