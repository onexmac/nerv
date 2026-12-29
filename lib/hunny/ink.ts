// eva02 (Marcos, 28 Dec: "Can we try in eva02 hunny app with the new icons?"): the reader's keys drawn with
// the dark ink set (flat forms, a light rim on top) instead of hairlines. Each icon plays its own tap story on
// springs when its key is clicked, so a key that re-renders never loses it. Off unless the payload asks (data.ink).
import { INK } from "./ink-icons";
import { cascadeOut, springs } from "../histok/springs";

// the size each key had as a hairline (the solid glyph reads a touch smaller, so it keeps the height)
const SIZE: Record<string, number> = { toc: 22, aa: 22, mark: 22, ribbon: 20, hi: 16, qt: 16, cp: 16, bin: 16, home: 22, reload: 18, undo: 22, tick: 22, lead0: 18, lead1: 18, lead2: 18, view: 20, menu: 22 };

let seq = 0;
// every copy gets its own ids, so a gradient, a filter or a chained begin never answers to another copy
function own(svg: string, px: number): string {
  const p = `ink${(seq++).toString(36)}-`;
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  let s = svg.replace("WH", `width="${px}" height="${px}"`);
  for (const id of ids) {
    const e = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    s = s
      .replace(new RegExp(`id="${e}"`, "g"), `id="${p}${id}"`)
      .replace(new RegExp(`url\\(#${e}\\)`, "g"), `url(#${p}${id})`)
      .replace(new RegExp(`href="#${e}"`, "g"), `href="#${p}${id}"`)
      .replace(new RegExp(`([";\\s])${e}\\.(begin|end)`, "g"), `$1${p}${id}.$2`);
  }
  return s;
}

/** Swaps the keys of the icon table for their ink twins; lead (the spacing picker) becomes one per density. */
export function inkIcons<T extends Record<string, unknown>>(icon: T) {
  for (const k of Object.keys(INK)) {
    if (k.startsWith("lead")) continue;
    if (!(k in icon)) continue;
    Object.defineProperty(icon, k, { configurable: true, enumerable: true, get: () => own(INK[k], SIZE[k] ?? 20) });
  }
  if (INK.lead0 && INK.lead1 && INK.lead2) Object.defineProperty(icon, "lead", { configurable: true, enumerable: true, value: (n: number) => own(INK[`lead${n}`], SIZE[`lead${n}`]) });
}

/* ---- springs: each icon is a still drawing whose parts (data-p) move and whose flowing shapes (data-d1) morph ---- */
// Hunny's tap stories held to Calm's restraint, on real springs (Marcos, 29 Dec: "Hunny+calm, springy"): they overshoot,
// settle, and take a second tap mid-motion. Spring values are the portal's (lib/histok/springs.ts), plus two of their own.
type K = readonly [number, number];
const sp = (s: { stiffness: number; damping: number }): K => [s.stiffness, s.damping];
const PRE: Record<string, K> = {
  calm: sp(springs.expanding),
  pop: sp(springs.popping),
  snap: sp(cascadeOut),
  soft: sp(springs.settling),
  tog: sp(springs.snappy),
  feather: [70, 4.4], // a feather settling: light and slow to stop
  drop: [260, 15], // the bookmark landing: one clear bounce
};
type Ch = { x: number; v: number; t: number; k: number; c: number; a: number };
type Morph = { p: Element; sep: string[]; a: number[]; b: number[] };
type Part = { els: SVGGraphicsElement[]; ch: Record<string, Ch>; morph: Morph[]; o?: [number, number]; jelly?: number };
const NUM = /-?\d*\.?\d+(?:e-?\d+)?/g;
const REST: Record<string, number> = { tx: 0, ty: 0, r: 0, s: 1, sx: 1, sy: 1, m: 0 };

class Ink {
  parts: Record<string, Part> = { _: { els: [], ch: {}, morph: [] } };
  live = false;
  constructor(public svg: SVGSVGElement) {
    svg.querySelectorAll<SVGGraphicsElement>("[data-p]").forEach((el) => {
      const n = el.dataset.p!;
      (this.parts[n] ??= { els: [], ch: {}, morph: [] }).els.push(el);
    });
    svg.querySelectorAll<SVGElement>("[data-d1]").forEach((p) => {
      const host = p.parentElement?.closest<SVGElement>("[data-p]");
      const d0 = p.getAttribute("d") ?? "";
      const a = (d0.match(NUM) ?? []).map(Number), b = (p.dataset.d1!.match(NUM) ?? []).map(Number);
      if (a.length === b.length) this.parts[host?.dataset.p ?? "_"].morph.push({ p, sep: d0.split(NUM), a, b });
    });
  }
  /** a part turns around a point of its own box (fx, fy: 0 to 1), measured once it is on screen */
  o(n: string, fx: number, fy: number) {
    const P = this.parts[n];
    if (!P || P.o) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const e of P.els) {
      const b = e.getBBox();
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (x1 > x0) P.o = [x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy];
  }
  c(n: string, ch: string): Ch {
    const P = this.parts[n] ?? (this.parts[n] = { els: [], ch: {}, morph: [] });
    return (P.ch[ch] ??= { x: REST[ch], v: 0, t: REST[ch], k: 170, c: 17, a: 0 });
  }
  set(n: string, ch: string, x: number) {
    const c = this.c(n, ch);
    c.x = x; c.v = 0;
    this.run();
  }
  to(n: string, ch: string, t: number, pre = "calm", delay = 0) {
    const go = () => { const c = this.c(n, ch); [c.k, c.c] = PRE[pre]; c.t = t; this.run(); };
    if (delay) setTimeout(go, delay); else go();
  }
  kick(n: string, ch: string, v: number, pre = "pop", delay = 0) {
    const go = () => { const c = this.c(n, ch); [c.k, c.c] = PRE[pre]; c.v += v; this.run(); };
    if (delay) setTimeout(go, delay); else go();
  }
  run() {
    if (this.live) return;
    this.live = true;
    let last = performance.now();
    const f = (now: number) => {
      const h = Math.min(0.034, (now - last) / 1000) / 4;
      last = now;
      let busy = false;
      for (const P of Object.values(this.parts)) {
        for (const c of Object.values(P.ch)) {
          for (let i = 0; i < 4; i++) { c.a = -c.k * (c.x - c.t) - c.c * c.v; c.v += c.a * h; c.x += c.v * h; }
          if (Math.abs(c.x - c.t) > 1e-4 || Math.abs(c.v) > 1e-3) busy = true;
          else { c.x = c.t; c.v = 0; c.a = 0; }
        }
        this.paint(P);
      }
      if (busy && this.svg.isConnected) requestAnimationFrame(f);
      else this.live = false;
    };
    requestAnimationFrame(f);
  }
  paint(P: Part) {
    const g = (ch: string) => P.ch[ch]?.x ?? REST[ch];
    if (P.morph.length) {
      const m = Math.max(-0.25, Math.min(1.25, g("m")));
      for (const M of P.morph) {
        let d = M.sep[0];
        for (let i = 0; i < M.a.length; i++) d += (M.a[i] + (M.b[i] - M.a[i]) * m).toFixed(3) + M.sep[i + 1];
        M.p.setAttribute("d", d);
      }
    }
    if (!P.els.length) return;
    let sx = g("s") * g("sx"), sy = g("s") * g("sy");
    // jelly: a falling part stretches as it speeds up and squashes as it is stopped
    if (P.jelly && P.ch.ty) { const st = Math.max(-0.18, Math.min(0.18, P.ch.ty.a * P.jelly)); sy *= 1 + st; sx *= 1 - st * 0.6; }
    const [ox, oy] = P.o ?? [12, 12];
    const tf = `translate(${g("tx").toFixed(3)} ${g("ty").toFixed(3)}) translate(${ox} ${oy}) rotate(${g("r").toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-ox} ${-oy})`;
    for (const e of P.els) e.setAttribute("transform", tf);
  }
}

const spacing = (I: Ink) => {
  const ys = [0, 1, 2, 3].map((i) => +(I.parts[`l${i}`]?.els[0]?.dataset.y ?? 0));
  const mid = (ys[0] + ys[3]) / 2;
  ys.forEach((y, i) => { I.o(`l${i}`, 0.5, 0.5); I.set(`l${i}`, "ty", (mid - y) * 0.75); I.to(`l${i}`, "ty", 0, "pop", Math.abs(i - 1.5) * 40); });
};
// the stories (the two toggles have none: they move only when their state changes, inkState)
const PLAY: Record<string, (I: Ink) => void> = {
  home(I) {
    I.o("house", 0.5, 1); I.o("door", 0.15, 1); I.o("puff", 0.3, 1);
    I.set("house", "sy", 0.86); I.set("house", "sx", 1.07); I.to("house", "sy", 1, "pop"); I.to("house", "sx", 1, "pop"); I.kick("house", "ty", -36, "pop", 40);
    I.kick("door", "r", -160, "pop", 120);
    I.set("puff", "s", 0.3); I.set("puff", "ty", 1.6); I.to("puff", "s", 1, "soft", 170); I.to("puff", "ty", 0, "soft", 170);
  },
  contents(I) {
    [0, 1, 2].forEach((i) => { const n = `b${i}`; I.o(n, 0, 0.5); I.set(n, "sx", 0.5); I.set(n, "tx", -1.2); I.to(n, "sx", 1, "pop", i * 55); I.to(n, "tx", 0, "pop", i * 55); });
  },
  typography(I) {
    ["A", "a"].forEach((n, i) => { I.to(n, "m", 0.8, "snap", i * 110); I.to(n, "m", 0, "pop", 140 + i * 110); });
  },
  bookmark(I) {
    I.o("mark", 0.5, 1); I.parts.mark.jelly = 0.00005; I.svg.style.overflow = "hidden";
    I.set("mark", "ty", -17); I.to("mark", "ty", 0, "drop");
  },
  quill(I) {
    I.o("quill", 0, 1);
    I.set("quill", "r", -22); I.to("quill", "r", 0, "feather");
    I.kick("quill", "tx", 20, "soft", 300); I.kick("quill", "ty", -14, "soft", 300); I.kick("quill", "tx", -12, "soft", 470); I.kick("quill", "ty", 9, "soft", 470);
  },
  quote(I) {
    I.o("L", 0.5, 0.6); I.o("R", 0.5, 0.6);
    I.set("L", "s", 0.45); I.to("L", "s", 1, "pop"); I.set("R", "s", 0.45); I.set("R", "tx", 2.4); I.to("R", "s", 1, "pop", 110); I.to("R", "tx", 0, "pop", 110);
    I.kick("L", "tx", -20, "pop", 230); I.kick("R", "tx", 12, "pop", 230);
  },
  copy(I) {
    I.o("front", 0.5, 0.5); I.o("back", 0.5, 0.5);
    I.to("front", "tx", 2.2, "snap"); I.to("front", "ty", -1.8, "snap"); I.to("front", "r", -7, "snap");
    for (const c of ["tx", "ty", "r"]) I.to("front", c, 0, "pop", 150);
    I.set("back", "s", 0.95); I.to("back", "s", 1, "pop", 180);
  },
  trash(I) {
    I.o("lid", 0.08, 1); I.o("bin", 0.5, 1);
    I.kick("lid", "r", -330, "pop"); I.kick("lid", "ty", -28, "pop"); I.kick("bin", "sy", -2.2, "pop", 70);
  },
  undo(I) { I.o("arrow", 0.5, 0.5); I.kick("arrow", "r", -420, "pop"); I.set("arrow", "s", 0.94); I.to("arrow", "s", 1, "pop"); },
  check(I) { I.o("tick", 0.35, 1); I.to("tick", "m", 1, "snap"); I.to("tick", "m", 0, "pop", 150); I.kick("tick", "r", -110, "pop", 150); },
  reload(I) { I.o("spin", 0.5, 0.5); I.to("spin", "r", I.c("spin", "r").t + 360, "calm"); I.set("spin", "s", 0.86); I.to("spin", "s", 1, "soft"); },
  "spacing-tight": spacing,
  "spacing-medium": spacing,
  "spacing-loose": spacing,
};
const INKS = new WeakMap<SVGSVGElement, Ink>();
const ink = (svg: SVGSVGElement) => INKS.get(svg) ?? (INKS.set(svg, new Ink(svg)), INKS.get(svg)!);

/** Plays an ink icon's story from where it stands. */
export function playInk(svg: SVGSVGElement) {
  const k = svg.dataset.ink;
  if (k && PLAY[k]) PLAY[k](ink(svg));
}

/** A click anywhere in the reader plays the ink icon of what was touched (capture: before the key re-renders). */
export function inkTaps(host: HTMLElement): () => void {
  const on = (e: Event) => {
    const t = e.target as Element | null;
    const key = t?.closest("button, [role=button], .lnk, .row, .opt, label");
    const svg = (key ?? t)?.querySelector?.<SVGSVGElement>("svg.qv") ?? t?.closest<SVGSVGElement>("svg.qv");
    if (svg) playInk(svg);
  };
  host.addEventListener("click", on, true);
  return () => host.removeEventListener("click", on, true);
}

/** An ink icon by name, for a key that is not in the icon table (the shelf's view key). */
export function inkSvg(k: string): string | null {
  return INK[k] ? own(INK[k], SIZE[k] ?? 20) : null;
}

/** A two-state ink icon (view-toggle, menu-close): `on` flows to its other shape (data-d1), off back, on a spring, so a
 *  tap mid-flow turns it around where it is (Marcos, 29 Dec: the Contents key has to get back to the burger after it
 *  closes). Without `move` it lands at once. */
export function inkState(svg: SVGSVGElement, on: boolean, move = true) {
  const I = ink(svg);
  if (move) I.to("_", "m", on ? 1 : 0, "tog");
  else I.set("_", "m", on ? 1 : 0), (I.c("_", "m").t = on ? 1 : 0);
}

/** Holds a key's two-state icon to one of its classes: the morph runs each time the class comes or goes. */
export function inkFollow(key: HTMLElement, cls: string): () => void {
  const svg = key.querySelector<SVGSVGElement>("svg.qv");
  if (!svg) return () => {};
  let was = key.classList.contains(cls);
  inkState(svg, was, false);
  const mo = new MutationObserver(() => {
    const now = key.classList.contains(cls);
    if (now !== was) inkState(svg, (was = now));
  });
  mo.observe(key, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
