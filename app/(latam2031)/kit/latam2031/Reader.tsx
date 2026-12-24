"use client";

import { useEffect, useRef } from "react";
import type { ShelfBook } from "@/lib/hunny/parts";
import { mountLatam } from "@/lib/latam2031/mount";

/** Plain DOM on its own springs (lib/hunny/reader.ts); React only gives it a place to live. */
export function Reader({ shelf, version }: { shelf: ShelfBook[]; version: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return mountLatam(ref.current, { shelf, base: "/kit/latam2031/img/", fonts: "/kit/hunny/fonts/", version, logUrl: "/kit/latam2031/changelog" });
  }, [shelf, version]);
  return <div ref={ref} />;
}
