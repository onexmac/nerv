"use client";

import { useEffect, useRef } from "react";

/** Mounts the shop from components/olde/mount.ts, the same code the artifact runs. */
export function Olde({ version }: { version?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("./mount").then(({ mountOlde }) => {
      if (!gone && root.current) stop = mountOlde(root.current, { version });
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [version]);
  return <div ref={root} />;
}
