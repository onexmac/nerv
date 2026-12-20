"use client";

import { useEffect, useRef } from "react";
import type { EvalRun } from "./mount";

/** Mounts the page from components/evals/mount.ts, the same code the artifact runs. */
export function Evals({ run, version }: { run: EvalRun; version?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("./mount").then(({ mountEvals }) => {
      if (!gone && root.current) stop = mountEvals(root.current, { run, version, logUrl: "/ad/evals/changelog" });
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [run, version]);
  return <div ref={root} />;
}
