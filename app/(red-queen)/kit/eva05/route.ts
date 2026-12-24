import fs from "node:fs";
import path from "node:path";

// Red Queen's eva05, unlisted (Marcos, 24 Dec: "let's upload unlisted in kit/eva05 with the loading screen ... just to
// show it"): the lab's own page (scripts/red-queen/eva05) over the game's live files, made once when the site is built.
// The <base> sends its paths to the game's folder; its one script of its own goes in the page.
export const dynamic = "force-static";

export function GET() {
  const read = (f: string) => fs.readFileSync(path.join(process.cwd(), "scripts/red-queen/eva05", f), "utf8");
  const out = read("index.html")
    .replace("<head>", () => '<head><base href="/kit/red-queen/">')
    .replace('<script src="spin.js"></script>', () => `<script>${read("spin.js")}</script>`);
  return new Response(out, { headers: { "content-type": "text/html; charset=utf-8" } });
}
