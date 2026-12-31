import fs from "node:fs";
import path from "node:path";
import { readChangelog } from "@/lib/changelog";

// Meadow is a plain page, not React: its files live in public/kit/meadow and this serves its index.html at the app's
// own address, made once when the site is built (as Red Queen's). Two things go in on the way: a <base> so the page's
// own paths resolve inside its folder, and the version, read from CHANGELOG.md, on <html data-version>, where
// changes.js finds it.
export const dynamic = "force-static";

const DIR = "app/(meadow)/kit/meadow";

export function GET() {
  const html = fs.readFileSync(path.join(process.cwd(), "public/kit/meadow/index.html"), "utf8");
  const { version } = readChangelog(DIR);
  const out = html
    .replace('<html lang="en">', `<html lang="en" data-version="${version}">`)
    .replace("<head>", '<head><base href="/kit/meadow/">');
  return new Response(out, { headers: { "content-type": "text/html; charset=utf-8" } });
}
