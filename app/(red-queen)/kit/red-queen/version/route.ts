import { readChangelog } from "@/lib/changelog";

// The version that is live, and nothing else: what an open page asks to know whether there is a newer one (index.html as
// it loads, update.js after). Made once, when the site is built, as the page itself.
export const dynamic = "force-static";

export function GET() {
  const { version } = readChangelog("app/(red-queen)/kit/red-queen");
  return new Response(version, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
