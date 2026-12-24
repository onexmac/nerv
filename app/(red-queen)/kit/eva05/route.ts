import fs from "node:fs";
import path from "node:path";

// Red Queen's eva05, unlisted (Marcos, 24 Dec: "let's upload unlisted in kit/eva05 with the loading screen ... just to
// show it"): the lab's own page (scripts/red-queen/eva05) over the game's live files, made once when the site is built.
// The <base> sends its paths to the game's folder; its one script of its own has an address beside it.
export const dynamic = "force-static";

export function GET() {
  const out = fs
    .readFileSync(path.join(process.cwd(), "scripts/red-queen/eva05/index.html"), "utf8")
    .replace("<head>", '<head><base href="/kit/red-queen/"><script>window.RQ_SHOW=true</script>')
    .replace('src="spin.js"', 'src="/kit/eva05/spin.js"')
    .replace("new Worker('spin.js')", "new Worker('/kit/eva05/spin.js')");
  return new Response(out, { headers: { "content-type": "text/html; charset=utf-8" } });
}
