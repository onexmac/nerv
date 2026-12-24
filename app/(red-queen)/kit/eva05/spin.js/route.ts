import fs from "node:fs";
import path from "node:path";

// eva05's own script, the queen who spins into a pawn and back; the page runs it in a worker, so it needs an address.
export const dynamic = "force-static";

export function GET() {
  const js = fs.readFileSync(path.join(process.cwd(), "scripts/red-queen/eva05/spin.js"), "utf8");
  return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8" } });
}
