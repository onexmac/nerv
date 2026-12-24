import { readChangelog } from "@/lib/changelog";
import { siteBook } from "@/lib/latam2031/site";
import { Reader } from "./Reader";

export default function Page() {
  return <Reader shelf={siteBook().shelf} version={readChangelog("app/(latam2031)/kit/latam2031").version} />;
}
