import { Evals } from "@/components/evals/Evals";
import type { EvalRun } from "@/components/evals/mount";
import { readChangelog } from "@/lib/changelog";
import { runEvals } from "@/lib/evals/harness.mjs";

// The evals run when the site is built, on the code as it is in that commit.
export const dynamic = "force-static";

const { version } = readChangelog("app/(ad-evals)/ad/evals");

export default function Page() {
  const run = runEvals(process.cwd()) as EvalRun;
  return <Evals run={run} version={version} />;
}
