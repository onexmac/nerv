// eva02 (Marcos, 28 Dec: "Can we try in eva02 hunny app with the new icons?"): the reader's keys drawn with
// Quiver's hand-cut ink set instead of hairlines. Each icon carries its own tap story as SMIL; the key's own
// click plays it, so a key that re-renders never loses it. Off unless the payload asks (data.ink).
import { INK } from "./ink-icons";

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

/** Plays an ink icon's story from the start. */
export function playInk(svg: SVGSVGElement) {
  svg.querySelectorAll<SVGAnimationElement>("animate, animateTransform, animateMotion, set").forEach((a) => {
    const d = a.dataset.d;
    if (d === undefined) return;
    try {
      a.endElement();
    } catch {}
    try {
      a.beginElementAt(+d / 1000);
    } catch {}
  });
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

/** A two-state ink icon (view-toggle, menu-close): `on` runs its to-a morph and holds there, off its to-b.
 *  Without `move` it lands at once (a key drawn in a state it is already in). */
export function inkState(svg: SVGSVGElement, on: boolean, move = true) {
  const go = svg.querySelectorAll<SVGAnimationElement>(on ? ".to-a" : ".to-b");
  const stop = svg.querySelectorAll<SVGAnimationElement>(on ? ".to-b" : ".to-a");
  if (!go.length) return;
  stop.forEach((a) => {
    try {
      a.endElement();
    } catch {}
  });
  go.forEach((a) => {
    try {
      a.beginElementAt(move ? 0 : -30);
    } catch {}
  });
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
