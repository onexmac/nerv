import { changelogResponse } from "@/lib/changelog";

export const dynamic = "force-static";
export function GET() {
  return changelogResponse("app/(latam2031)/kit/latam2031");
}
