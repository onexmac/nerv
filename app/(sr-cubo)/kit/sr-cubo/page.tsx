import { readChangelog } from "@/lib/changelog";
import { SrCubo } from "@/components/sr-cubo/SrCubo";
import { LOADER_JS, loaderHtml } from "@/lib/sr-cubo/loader";

// The version comes from CHANGELOG.md when the site is built, so it is in the page from the first paint; the list of
// changes it opens is served by ./changelog and fetched only when it is opened. The loading screen (lib/sr-cubo/loader)
// is in the page's HTML with its own little script, so it shows and fills before the game's code has come.
export const dynamic = "force-static";

export default function Page() {
  const { version } = readChangelog("app/(sr-cubo)/kit/sr-cubo");
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: loaderHtml(2000) }} />
      <script dangerouslySetInnerHTML={{ __html: LOADER_JS }} />
      <SrCubo version={version} />
    </>
  );
}
