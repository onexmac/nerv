"use client";

// How things make room for each other. The layout goes to its new state at once; each thing then starts from where it
// was on screen and springs to its new place, so what is pushed is seen to be pushed.
import { useLayoutEffect, useRef, type RefObject } from "react";
import { animate, motionValue, type MotionValue } from "motion/react";
import { springs } from "@/lib/histok/springs";

type Rec = { x: number; y: number; w: number; h: number; mx: MotionValue<number>; my: MotionValue<number>; ms: MotionValue<number>; mo: MotionValue<number>; to: number };
const UNDER = 0.4;

/**
 * Every `[data-flow]` in the box flows when its place changes. `data-under`: it goes under whatever shares its place,
 * small and gone. `data-born`: when it first appears it comes out from under the box's "more" key. `corner`: things that
 * change size keep their top left corner and are never scaled (a card, whose outline useOutline moves).
 */
export function useFlow(boxRef: RefObject<HTMLElement | null>, corner = false) {
  const mem = useRef(new Map<HTMLElement, Rec>());
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const was = mem.current;
    const now = new Map<HTMLElement, Rec>();
    const key = [...was].find(([e]) => e.dataset.flow === "more")?.[1];
    const key0 = key && { x: key.x + key.mx.get(), y: key.y + key.my.get() };
    for (const e of el.querySelectorAll<HTMLElement>("[data-flow]")) {
      if (e.closest("[data-flowbox]") !== el || e.classList.contains("gone")) continue;
      const w = e.offsetWidth, h = e.offsetHeight;
      const x = e.offsetLeft + (corner ? 0 : w / 2), y = e.offsetTop + (corner ? 0 : h / 2);
      const to = e.dataset.under === undefined ? 1 : UNDER;
      let r = was.get(e);
      if (!r) {
        const born = e.dataset.born !== undefined && to === 1 && key0;
        r = { x, y, w, h, to, mx: motionValue(0), my: motionValue(0), ms: motionValue(to), mo: motionValue(to === 1 ? 1 : 0) };
        const v = r;
        const draw = () => {
          const [a, b, s, o] = [v.mx.get(), v.my.get(), v.ms.get(), v.mo.get()];
          e.style.transform = Math.abs(a) + Math.abs(b) < 0.05 && Math.abs(s - 1) < 0.001 ? "" : `translate(${a}px,${b}px) scale(${s})`;
          e.style.opacity = o > 0.999 ? "" : String(Math.max(0, o));
        };
        for (const m of [r.mx, r.my, r.ms, r.mo]) m.on("change", draw);
        draw();
        if (born) { r.mx.set(born.x - x); r.my.set(born.y - y); r.ms.set(UNDER); r.mo.set(0); r.to = UNDER; }
      }
      const dx = r.x + r.mx.get() - x, dy = r.y + r.my.get() - y;
      const born = r.to !== to;
      if (Math.abs(r.x - x) + Math.abs(r.y - y) > 0.5 || born || r.w !== w) {
        r.mx.set(dx); r.my.set(dy);
        if (!corner && r.w) r.ms.set((r.ms.get() * r.w) / w);
        animate(r.mx, 0, springs.completing);
        animate(r.my, 0, springs.completing);
        animate(r.ms, to, springs.completing);
        animate(r.mo, to === 1 ? 1 : 0, springs.completing);
      }
      Object.assign(r, { x, y, w, h, to });
      now.set(e, r);
    }
    mem.current = now;
  });
}

/** A card that changes size: its content is laid out at the new size at once and the outline runs out over it, or back. */
export function useOutline(cardRef: RefObject<HTMLElement | null>, edgeRef: RefObject<HTMLElement | null>) {
  const size = useRef<{ w: number; h: number; mw: MotionValue<number>; mh: MotionValue<number> } | null>(null);
  useLayoutEffect(() => {
    const c = cardRef.current, g = edgeRef.current;
    if (!c || !g) return;
    const w = c.offsetWidth, h = c.offsetHeight;
    let s = size.current;
    const draw = () => {
      if (!s) return;
      const a = s.mw.get(), b = s.mh.get();
      const home = Math.abs(a - s.w) + Math.abs(b - s.h) < 0.1;
      g.style.cssText = home ? "" : `width:${a}px;height:${b}px;right:auto;bottom:auto`;
      c.style.clipPath = home ? "" : `inset(0 ${s.w - a}px ${s.h - b}px 0 round 16px)`;
    };
    if (!s) {
      s = size.current = { w, h, mw: motionValue(w), mh: motionValue(h) };
      s.mw.on("change", draw);
      s.mh.on("change", draw);
      return;
    }
    if (Math.abs(s.w - w) < 1 && Math.abs(s.h - h) < 1) return;
    Object.assign(s, { w, h });
    draw();
    animate(s.mw, w, springs.completing);
    animate(s.mh, h, springs.completing);
  });
}

/**
 * The height of something that folds, from pixels to pixels, never to "auto": motion measures that by collapsing it for
 * an instant, and at the foot of a list the scroll loses its place. Its first child is what it holds. `least` keeps it
 * from shrinking below a height (a folder a set is being taken out of).
 */
export function useHeight(ref: RefObject<HTMLElement | null>, open: boolean, least = 0) {
  const last = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const inner = (el.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
    const to = open ? Math.max(inner, least) : 0;
    const was = last.current;
    last.current = to;
    if (was === null || Math.abs(was - to) < 0.5) return;
    const from = el.style.height ? parseFloat(el.style.height) : was;
    el.style.height = `${from}px`;
    animate(from, to, {
      ...(to > from ? springs.expanding : springs.shrinking),
      onUpdate: (v) => { if (last.current === to) el.style.height = `${Math.max(0, v)}px`; },
      onComplete: () => { if (last.current === to && open && !least) el.style.height = ""; },
    });
  });
}
