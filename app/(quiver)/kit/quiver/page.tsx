import { Quiver } from "@/components/quiver/Quiver";
import { readChangelog } from "@/lib/changelog";

const { version } = readChangelog("app/(quiver)/kit/quiver");

export default function Page() {
  return <Quiver version={version} />;
}
