import { readChangelog } from "@/lib/changelog";
import { siteShelf } from "@/lib/hunny/load";
import { Reader } from "../../../(hunny)/kit/hunny/Reader";

// Bookshelf: Hunny's reader under its own name, with the dark ink icons (lib/hunny/ink.ts). The books are Hunny's,
// fetched in two parts an edition from /kit/hunny/books/ (lib/hunny/parts.ts), as are the drawings and the edits.
export default function Page() {
  return <Reader shelf={siteShelf().shelf} version={readChangelog("app/(bookshelf)/kit/bookshelf").version} name="Bookshelf" logUrl="/kit/bookshelf/changelog" ink />;
}
