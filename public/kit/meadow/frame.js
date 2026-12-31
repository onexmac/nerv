"use strict";
var VVV = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // scripts/meadow/frame.entry.js
  var frame_entry_exports = {};
  __export(frame_entry_exports, {
    mountVvv: () => mountVvv
  });

  // components/vvv/measure.ts
  var BAR_MAX = 150;
  function typingNow() {
    const a = typeof document === "undefined" ? null : document.activeElement;
    return a instanceof HTMLElement && (a.isContentEditable || a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT");
  }
  var focusAt = -1e9;
  var focusWatched = false;
  var KB_SETTLE = 1200;
  function keyboardNear() {
    if (!focusWatched && typeof document !== "undefined") {
      focusWatched = true;
      const on = () => focusAt = performance.now();
      document.addEventListener("focusin", on, true);
      document.addEventListener("focusout", on, true);
    }
    return typingNow() || performance.now() - focusAt < KB_SETTLE;
  }
  function watchVvvInset(gutter, onChange) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
    const lvh = document.createElement("div");
    const svh = document.createElement("div");
    const dvh = document.createElement("div");
    for (const [el, h] of [[lvh, "100lvh"], [svh, "100svh"], [dvh, "100dvh"]]) {
      el.style.cssText = `position:fixed;left:0;top:0;width:0;height:${h};visibility:hidden;pointer-events:none`;
      document.body.appendChild(el);
    }
    document.body.appendChild(probe);
    let told = "";
    const measure = () => {
      const cs = getComputedStyle(probe);
      const sat = parseFloat(cs.paddingTop) || 0;
      const sab = parseFloat(cs.paddingBottom) || 0;
      const L = lvh.getBoundingClientRect().height;
      const seen = window.visualViewport?.height ?? window.innerHeight;
      const short = L - seen;
      const bar = Math.max(0, L - svh.getBoundingClientRect().height, L - dvh.getBoundingClientRect().height, short <= BAR_MAX && !keyboardNear() ? short : 0);
      const inset = { top: Math.round(sat + gutter), bottom: Math.round(Math.max(bar, sab) + gutter), sat: Math.round(sat) };
      const now = `${inset.top},${inset.bottom},${inset.sat}`;
      if (now === told) return;
      told = now;
      onChange(inset);
    };
    let later = 0;
    let settled = 0;
    const onFocus = () => {
      clearTimeout(later);
      clearTimeout(settled);
      measure();
      later = window.setTimeout(measure, 450);
      settled = window.setTimeout(measure, KB_SETTLE + 50);
    };
    const sizes = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    for (const el of [probe, lvh, svh, dvh]) sizes?.observe(el, { box: "border-box" });
    let waits = [];
    const settle = () => {
      waits.forEach(clearTimeout);
      measure();
      waits = [100, 400, 1e3, 2500].map((ms) => window.setTimeout(measure, ms));
    };
    const onShown = () => {
      if (!document.hidden) settle();
    };
    settle();
    window.addEventListener("pageshow", settle);
    window.addEventListener("orientationchange", settle);
    document.addEventListener("visibilitychange", onShown);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocus);
    return () => {
      clearTimeout(later);
      clearTimeout(settled);
      waits.forEach(clearTimeout);
      sizes?.disconnect();
      window.removeEventListener("pageshow", settle);
      window.removeEventListener("orientationchange", settle);
      document.removeEventListener("visibilitychange", onShown);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocus);
      for (const el of [probe, lvh, svh, dvh]) el.remove();
    };
  }
  function watchVvvCut(frame, onChange) {
    let seen = 0;
    let vv = 0;
    let last = -1;
    const own = typeof window !== "undefined" && window.top === window;
    const emit = () => {
      const c = own ? 0 : Math.round(Math.max(seen, vv));
      if (c === last) return;
      last = c;
      onChange(c);
    };
    const fromViewport = () => {
      const v = window.visualViewport;
      vv = v && v.offsetTop > 1 ? Math.max(0, v.offsetTop - frame.getBoundingClientRect().top) : 0;
      emit();
    };
    const ground = frame.parentElement ?? frame;
    const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        const hid = e.intersectionRatio > 0 ? Math.max(0, e.intersectionRect.top - e.boundingClientRect.top) : 0;
        seen = Math.max(0, hid - (frame.getBoundingClientRect().top - e.boundingClientRect.top));
        emit();
      },
      // fine steps, so the clip follows the slide closely (a ground 800 tall: 4 px a step)
      { threshold: Array.from({ length: 201 }, (_, i) => i / 200) }
    ) : null;
    io?.observe(ground);
    window.visualViewport?.addEventListener("scroll", fromViewport);
    window.visualViewport?.addEventListener("resize", fromViewport);
    const onFocus = () => window.setTimeout(emit, 0);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocus);
    return () => {
      io?.disconnect();
      window.visualViewport?.removeEventListener("scroll", fromViewport);
      window.visualViewport?.removeEventListener("resize", fromViewport);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocus);
    };
  }
  function vvvClip(radius, tall, cut = 0, gutter = 6) {
    if (cut > 0) return `inset(${Math.round(cut + gutter)}px 0 0 0 round ${radius}px)`;
    return tall ? `inset(0 round 0 0 ${radius}px ${radius}px)` : `inset(0 round ${radius}px)`;
  }
  function holdVvv(ground, onKeyboard) {
    if (typeof window === "undefined" || window.top !== window) return () => void 0;
    let off = -1;
    let kb = -1;
    const apply = () => {
      const v = window.visualViewport;
      const plain = !!v && Math.abs(v.scale - 1) < 0.01;
      const o = plain ? Math.max(0, Math.round(v.offsetTop)) : 0;
      if (o !== off) {
        off = o;
        ground.style.translate = o ? `0 ${o}px` : "";
      }
      const k = plain && typingNow() ? Math.max(0, Math.round(ground.offsetHeight - v.height)) : 0;
      if (k !== kb) {
        kb = k;
        onKeyboard?.(k);
      }
    };
    let raf = 0;
    const follow = () => {
      apply();
      raf = keyboardNear() || off > 0 ? requestAnimationFrame(follow) : 0;
    };
    const wake = () => {
      apply();
      if (!raf) raf = requestAnimationFrame(follow);
    };
    apply();
    window.visualViewport?.addEventListener("scroll", wake);
    window.visualViewport?.addEventListener("resize", wake);
    document.addEventListener("focusin", wake);
    document.addEventListener("focusout", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.visualViewport?.removeEventListener("scroll", wake);
      window.visualViewport?.removeEventListener("resize", wake);
      document.removeEventListener("focusin", wake);
      document.removeEventListener("focusout", wake);
      ground.style.translate = "";
    };
  }

  // components/vvv/plain.ts
  function mountVvv(host, { fit = "short", radius = 28, gutter = 6, className = "" } = {}) {
    const tall = fit === "tall";
    const ground = document.createElement("div");
    ground.style.cssText = "position:fixed;left:0;right:0;top:0;height:100lvh;overflow:hidden;background:#000";
    const frame = document.createElement("div");
    frame.dataset.vvv = "";
    frame.className = className;
    frame.style.cssText = `position:absolute;left:0;right:0;margin:0 auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;border-radius:${tall ? `0 0 ${radius}px ${radius}px` : `${radius}px`};clip-path:${vvvClip(radius, tall)};transition:clip-path .12s linear`;
    ground.appendChild(frame);
    host.prepend(ground);
    const stop = watchVvvInset(gutter, (i) => {
      frame.style.top = `${tall ? 0 : i.top}px`;
      frame.style.bottom = `${i.bottom}px`;
      frame.style.paddingTop = tall ? `${i.sat}px` : "";
      frame.style.scrollPaddingTop = tall ? `${i.sat}px` : "";
    });
    const stopCut = watchVvvCut(frame, (cut) => frame.style.clipPath = vvvClip(radius, tall, cut, gutter));
    const stopHold = holdVvv(ground, (kb) => {
      ground.style.setProperty("--vvv-kb", `${kb}px`);
      frame.style.scrollPaddingBottom = kb ? `${kb + 24}px` : "";
    });
    const html = document.documentElement;
    const prev = [html.style.overflow, html.style.overscrollBehavior, document.body.style.overflow];
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    document.body.style.overflow = "hidden";
    return {
      frame,
      stop() {
        stop();
        stopCut();
        stopHold();
        [html.style.overflow, html.style.overscrollBehavior, document.body.style.overflow] = prev;
        ground.remove();
      }
    };
  }
  return __toCommonJS(frame_entry_exports);
})();
