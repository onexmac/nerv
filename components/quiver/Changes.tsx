"use client";

// The list of changes (docs/changelog.md, "In the app"), opened from the version at the foot of the list and grown out
// of it. Newest first: a version and Claude's line, the output; a tap on it unfolds what Marcos asked. It closes by a
// pull down from its top, a swipe right, a push on past its end, Escape or the key at its foot, back into the version.
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, usePresence, useTransform } from "motion/react";
import { haptic } from "@/lib/histok/haptic";
import { springs } from "@/lib/histok/springs";
import { useHeight } from "./flow";

type Entry = { v: string; date: string; out: string; ins: string[] };
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`(.+?)`/g, "$1").replace(/\[(.+?)\]\(.+?\)/g, "$1");
const parse = (text: string): Entry[] =>
  text.split(/^## (?=\d+\.\d+\.\d+ · )/m).slice(1).map((part) => {
    const [head] = part.split("\n", 1);
    const [v, date] = head.split(" · ");
    return {
      v, date,
      out: plain(/^\*\*Claude:\*\*\s*(.*)$/m.exec(part)?.[1] ?? ""),
      ins: [...part.matchAll(/^(?:Asked by Marcos|- \*\*Bug fix\.\*\* Marcos),? .*?: "(.*)"\s*$/gm)].map((m) => m[1]),
    };
  });

function Line({ e, first }: { e: Entry; first: boolean }) {
  const [on, setOn] = useState(false);
  const fold = useRef<HTMLDivElement>(null);
  useHeight(fold, on);
  return (
    <li>
      <button type="button" aria-expanded={on} onClick={() => { haptic.select(); setOn(!on); }}>
        <b>{e.v}{first ? <i>{e.date}</i> : null}</b>
        <div ref={fold} className="qv-said" style={{ height: 0 }} inert={!on}><div>{e.ins.map((t, i) => <p key={i}>{t}</p>)}</div></div>
        <span>{e.out}</span>
      </button>
    </li>
  );
}

export function Changes({ from, version, onClose }: { from: DOMRect; version: string; onClose: () => void }) {
  const sheet = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [here, gone] = usePresence();
  const x = useMotionValue(0), y = useMotionValue(0), grown = useMotionValue(0);
  const clip = useTransform(grown, (t) => {
    const o = sheet.current?.parentElement?.getBoundingClientRect();
    if (!o) return "inset(50%)";
    const k = 1 - Math.min(1, t);
    return t > 0.999 ? "none" : `inset(${(from.top - o.top) * k}px ${(o.right - from.right) * k}px ${(o.bottom - from.bottom) * k}px ${(from.left - o.left) * k}px round 14px)`;
  });

  useEffect(() => {
    const own = (window as unknown as { QUIVER_CHANGELOG?: string }).QUIVER_CHANGELOG;
    let on = true;
    (own ? Promise.resolve(own) : fetch("/kit/quiver/changelog").then((r) => (r.ok ? r.text() : ""))).catch(() => "").then((t) => { if (on) setEntries(parse(t)); });
    return () => { on = false; };
  }, []);
  useEffect(() => {
    if (here) { animate(grown, 1, springs.shrinking); return; }
    animate(x, 0, springs.shrinking);
    animate(y, 0, springs.shrinking);
    animate(grown, 0, { ...springs.shrinking, onComplete: gone });
  }, [here, gone, grown, x, y]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  useEffect(() => {
    const el = sheet.current, sc = list.current;
    if (!el || !sc) return;
    let g: { x: number; y: number; top: boolean; end: boolean; mode: "" | "side" | "down" | "past" | "scroll"; d: number } | null = null;
    const start = (e: TouchEvent) => { const t = e.touches[0]; g = { x: t.clientX, y: t.clientY, top: sc.scrollTop <= 0, end: sc.scrollTop >= sc.scrollHeight - sc.clientHeight - 1, mode: "", d: 0 }; };
    const moved = (e: TouchEvent) => {
      if (!g) return;
      const dx = e.touches[0].clientX - g.x, dy = e.touches[0].clientY - g.y;
      if (!g.mode) {
        if (Math.hypot(dx, dy) < 8) return;
        g.mode = dx > Math.abs(dy) ? "side" : g.top && dy > 0 ? "down" : g.end && dy < 0 ? "past" : "scroll";
      }
      if (g.mode === "scroll" || !e.cancelable) return;
      e.preventDefault();
      g.d = Math.max(0, g.mode === "side" ? dx : g.mode === "down" ? dy : -dy);
      if (g.mode === "side") x.set(g.d);
      else y.set(g.mode === "down" ? g.d * 0.7 : -Math.min(48, g.d * 0.25)); // past the end, against friction
    };
    const end = () => {
      if (g && g.mode && g.mode !== "scroll") {
        if (g.d > (g.mode === "past" ? 110 : 90)) { haptic.select(); onClose(); }
        else { animate(x, 0, springs.snappy); animate(y, 0, springs.snappy); }
      }
      g = null;
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", moved, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", moved); el.removeEventListener("touchend", end); el.removeEventListener("touchcancel", end); };
  }, [onClose, x, y]);

  return (
    <motion.div ref={sheet} className="qv-log" role="dialog" aria-modal="true" aria-label="Changes" style={{ x, y, clipPath: clip }}>
      <div ref={list} className="qv-log-list">
        <h2>Changes</h2>
        <p>Quiver {version}. Tap a line for what Marcos asked.</p>
        {entries ? <ol>{entries.length ? entries.map((e, i) => <Line key={e.v} e={e} first={i === 0} />) : <li>The list did not load.</li>}</ol> : null}
      </div>
      <footer><motion.button type="button" className="qv-import" onClick={() => { haptic.select(); onClose(); }} whileTap={{ scale: 0.94 }} transition={springs.snappy}>Close</motion.button></footer>
    </motion.div>
  );
}
