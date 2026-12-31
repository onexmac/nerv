import { changelogResponse } from "@/lib/changelog";

// Meadow's list of changes, for the sheet the version opens. Made once, when the site is built.
export const dynamic = "force-static";

export function GET() {
  return changelogResponse("app/(meadow)/kit/meadow");
}
