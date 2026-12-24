import fs from "node:fs";
import path from "node:path";
import { livePage } from "@/lib/bombillo/page.mjs";
import { readChangelog } from "@/lib/changelog";

// Etiquetas AD is a plain page: this serves bombillo.html at the app's own address, made once when the site is built,
// with its version from CHANGELOG.md (lib/bombillo/page.mjs has what changes on the way).
export const dynamic = "force-static";

const DIR = "app/(bombillo)/ad/bombillo";

export function GET() {
  const html = fs.readFileSync(path.join(process.cwd(), DIR, "bombillo.html"), "utf8");
  return new Response(livePage(html, readChangelog(DIR).version), { headers: { "content-type": "text/html; charset=utf-8" } });
}
