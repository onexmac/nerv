import { Olde } from "@/components/olde/Olde";
import { readChangelog } from "@/lib/changelog";

const { version } = readChangelog("app/(olde)/kit/olde");

export default function Page() {
  return <Olde version={version} />;
}
