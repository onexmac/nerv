"use client";
/* eslint-disable react-hooks/refs -- a dragged tile keeps where it is going in a ref: the finger moves faster than renders. */
// The swipr: the keyboard under the hoja is a ring of keyboards and menus a sideways swipe apart (Marcos, 19 Dec:
// "the magic comes from the swipe keyboard, all the menus are there … like Apple homescreen you can rearrange their
// order or hide some. The whole Apple numbers sidebar … should exist as a swipe option on the keyboard swiper").
// A carousel (Marcos, 20 Dec: "Swipr is a carousel (last one takes me to first when I swipe), the default is numpad and
// it's in the center, try to avoid scrolling when you can fit the whole thing in it, never resize, size has to be the
// same as the os keyboard which sits at the left of the numpad"): past the last page the first, Números in the middle,
// and on its left the phone's own keyboard, as one more page. Every page is the keyboard's height, so the keyboard
// lands on the swipr exactly and nothing moves. Numbers and Fórmulas are keypads (Cal35's keys); Texto, Celda, Tabla,
// Filas y columnas, Datos de AD and Versiones are Numbers' format sidebar laid as pages, each one panel that fits
// without a scroll (the data lists, AD and Versiones, scroll). Tabla's name is the one field on a page: writing it,
// its row stands on the keyboard (the double stack). Long-press the dots (or a page's title), or ⋮ → Editar teclados:
// the pages as tiles, dragged into a new order, a check to show or hide each, like the home screen's pages. Números
// stays, and the keyboard stays at its left.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type PointerEvent as RPE } from "react";
import { animate, motion, useIsPresent, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { haptic } from "@/lib/histok/haptic";
import { springs } from "@/lib/histok/springs";
import { fmt } from "@/lib/cal35/engine";
import { WHY_ES } from "@/lib/cal35/chain";
import { track, type Track } from "@/lib/cal35/track";
import { adChoices, adValue, key, modelName, show, totalOf, type Cell, type Fmt, type Table, type Tone } from "@/lib/cal35/sheet/book";
import { colName } from "@/lib/cal35/sheet/formula";
import { putAd } from "./Phone";
import { box, type BookState } from "./state";

export type PageId = "kbd" | "num" | "fx" | "txt" | "cel" | "tab" | "fil" | "ad" | "ver";
/** The pages one can move and hide, in their first order: Números in the middle once the keyboard joins it. */
export const PAGE_IDS: PageId[] = ["tab", "fil", "txt", "num", "fx", "ad", "cel", "ver"];
export const PAGE_NAMES: Record<PageId, string> = {
  kbd: "Teclado",
  num: "Números",
  fx: "Fórmulas",
  txt: "Texto",
  cel: "Celda",
  tab: "Tabla",
  fil: "Filas y columnas",
  ad: "Datos de AD",
  ver: "Versiones",
};
const FIXED: PageId[] = ["num"];
export type SwLayout = { order: PageId[]; hidden: PageId[] };
// the streamlined hoja starts with the keyboards and Texto; every page is a check away in either
const DEFAULT: Record<"full" | "lite", SwLayout> = {
  full: { order: PAGE_IDS, hidden: [] },
  lite: { order: PAGE_IDS, hidden: ["cel", "tab", "fil", "ver"] },
};

/** The ring as it shows: the phone's keyboard just left of Números, turned so Números sits in the middle. */
export function ring(l: SwLayout): PageId[] {
  const v = l.order.filter((id) => !l.hidden.includes(id) && id !== "kbd");
  v.splice(Math.max(0, v.indexOf("num")), 0, "kbd");
  const n = v.length, at = v.indexOf("num"), mid = Math.floor(n / 2);
  return v.map((_, i) => v[(((i + at - mid) % n) + n) % n]);
}

/** The pages' order and which are hidden, kept per form (full, lite) on the phone. */
export function useSwipr(form: "full" | "lite") {
  const store = `cal35.swipr2.${form}`;
  const [layout, setLayout] = useState<SwLayout>(DEFAULT[form]);
  useEffect(() => {
    let next = DEFAULT[form];
    try {
      const x = JSON.parse(localStorage.getItem(store) ?? "null") as SwLayout | null;
      if (x && Array.isArray(x.order)) {
        const order = [...x.order.filter((id) => PAGE_IDS.includes(id)), ...PAGE_IDS.filter((id) => !x.order.includes(id))];
        next = { order, hidden: (x.hidden ?? []).filter((id) => PAGE_IDS.includes(id) && !FIXED.includes(id)) };
      }
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- what the phone kept, read once it is there
    setLayout(next);
  }, [store, form]);
  const set = (l: SwLayout) => {
    setLayout(l);
    try { localStorage.setItem(store, JSON.stringify(l)); } catch {}
  };
  return { layout, set, visible: ring(layout) };
}

// ----- the ring: pages a swipe apart, the last one's next the first -----

const mod = (i: number, n: number) => ((i % n) + n) % n;
/** How far page i stands from where the ring is, the short way round: −n/2 … n/2 pages. */
const near = (d: number, n: number) => d - n * Math.round(d / n);

/** The swipr's ring. Its place is one number (`pos`, in pages, never wrapped): each page stands at its distance from
 *  it the short way round, so past the last page comes the first, from either side. A sideways drag moves it with the
 *  finger, a page a swipe; let go, it lands on a page on a spring that carries the finger's speed, and `go` hears the
 *  page inside the gesture (a page that raises the phone's keyboard has to ask in it). A page asked for from outside
 *  (a dot, a cell) is reached the short way. `head` (the dots) turns it too. */
export function Carousel({ pages, at, go, lock, className, head, pagesRef }: { pages: { id: string; node: ReactNode }[]; at: number; go: (i: number) => void; lock?: boolean; className?: string; head?: ReactNode; pagesRef?: Ref<HTMLDivElement> }) {
  const n = pages.length;
  const wrap = useRef<HTMLDivElement>(null);
  const w = useRef(1);
  const pos = useMotionValue(at);
  const aim = useRef(at);
  const run = useRef<{ stop: () => void } | null>(null);
  const g = useRef<{ id: number; x: number; y: number; p0: number; from: number; lock?: "h" | "v"; tr: Track } | null>(null);
  const swallow = useRef(false);
  useLayoutEffect(() => {
    const el = wrap.current!;
    const ro = new ResizeObserver(() => { w.current = el.offsetWidth || 1; });
    ro.observe(el);
    w.current = el.offsetWidth || 1;
    return () => ro.disconnect();
  }, []);
  const to = (p: number, v = 0) => {
    aim.current = p;
    run.current?.stop();
    run.current = animate(pos, p, { ...springs.snappy, velocity: v });
  };
  // a page shown or hidden: the ring is another, and it stands where it is, no trip round
  const nWas = useRef(n);
  useLayoutEffect(() => {
    if (nWas.current === n) return;
    nWas.current = n;
    run.current?.stop();
    aim.current = at;
    pos.set(at);
  }, [n, at, pos]);
  // a page asked for: the short way round
  useEffect(() => {
    if (mod(aim.current, n) === at) return;
    let d = mod(at - aim.current, n);
    if (d > n / 2) d -= n;
    to(aim.current + d);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `to` writes refs only
  }, [at, n]);
  useEffect(() => () => run.current?.stop(), []);
  const land = (v: number) => {
    const s = g.current;
    const p = pos.get(), from = s?.from ?? aim.current;
    let t = Math.round(p);
    if (Math.abs(v) > 0.35) t = v < 0 ? Math.ceil(p) : Math.floor(p);
    t = Math.max(from - 1, Math.min(from + 1, t)); // a page a swipe
    to(t, (-v * 1000) / w.current);
    const i = mod(t, n);
    if (i !== at) { haptic.select(); go(i); }
  };
  return (
    <div
      ref={wrap}
      className={`sw-car${className ? ` ${className}` : ""}`}
      onPointerDown={(e) => {
        if (lock) return; // the double stack: the page being written stays
        const on = e.target as HTMLElement;
        if (on.closest(".sw-chips") || (on.matches("input") && on === document.activeElement)) return; // a strip of its own, a field being written: theirs, not a page turn
        if (g.current) { land(0); g.current = null; return; } // a second finger: settle
        run.current?.stop();
        g.current = { id: e.pointerId, x: e.clientX, y: e.clientY, p0: pos.get(), from: aim.current, tr: track() };
        g.current.tr.add(e);
      }}
      onPointerMove={(e) => {
        const s = g.current;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!s.lock && Math.hypot(dx, dy) > 8) {
          s.lock = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
          if (s.lock === "h") { wrap.current!.setPointerCapture(e.pointerId); swallow.current = true; }
          else if (Math.round(s.p0) !== s.p0) to(aim.current); // turned up or down mid-landing: finish the landing
        }
        if (s.lock !== "h") return;
        pos.set(s.p0 - dx / w.current);
        s.tr.add(e);
      }}
      onPointerUp={(e) => {
        const s = g.current;
        if (!s || s.id !== e.pointerId) return;
        if (s.lock === "h") {
          // velocity from every sample of the last 60 ms; a finger that rested has none
          land(s.tr.velocity(e.timeStamp).x);
          window.setTimeout(() => (swallow.current = false), 60);
        } else if (Math.round(pos.get()) !== pos.get()) to(aim.current);
        g.current = null;
      }}
      onPointerCancel={() => { if (g.current) { if (g.current.lock === "h") land(0); else to(aim.current); g.current = null; } swallow.current = false; }}
      onClickCapture={(e) => { if (swallow.current) { e.stopPropagation(); e.preventDefault(); swallow.current = false; } }}
    >
      {head}
      <div ref={pagesRef} className="sw-car-pages">
        {pages.map((p, i) => (
          <RingPage key={p.id} i={i} n={n} pos={pos} on={i === at}>{p.node}</RingPage>
        ))}
      </div>
    </div>
  );
}

function RingPage({ i, n, pos, on, children }: { i: number; n: number; pos: MotionValue<number>; on: boolean; children: ReactNode }) {
  const x = useTransform(pos, (p) => `${near(i - p, n) * 100}%`);
  // only the page in sight and the one coming in are drawn
  const visibility = useTransform(pos, (p) => (Math.abs(near(i - p, n)) < 1 ? "visible" : "hidden"));
  return (
    <motion.div className={`cal-page${on ? " on" : ""}`} inert={!on} style={{ x, visibility }}>
      {children}
    </motion.div>
  );
}

// ----- the dots: where you are; a long press edits the pages -----

/** A press held still (480 ms) acts; the click that ends it does nothing. */
function useHold(act: () => void) {
  const t = useRef(0);
  const at = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);
  const stop = () => { clearTimeout(t.current); at.current = null; };
  return {
    fired,
    on: {
      onPointerDown: (e: RPE) => {
        fired.current = false;
        at.current = { x: e.clientX, y: e.clientY };
        clearTimeout(t.current);
        t.current = window.setTimeout(() => { at.current = null; fired.current = true; haptic.drag(); act(); }, 480);
      },
      onPointerMove: (e: RPE) => { const a = at.current; if (a && Math.hypot(e.clientX - a.x, e.clientY - a.y) > 8) stop(); },
      onPointerUp: stop,
      onPointerCancel: stop,
      onClickCapture: (e: React.MouseEvent) => { if (fired.current) { e.stopPropagation(); e.preventDefault(); fired.current = false; } },
    },
  };
}

/** Where you are in the ring; a long press edits the pages. Over the phone's keyboard they are all that shows of the
 *  swipr: a tap there takes you back to Números (`home`). */
export function Dots({ ids, at, go, edit, home }: { ids: PageId[]; at: number; go: (i: number) => void; edit: () => void; home?: () => void }) {
  const hold = useHold(edit);
  return (
    <div className={`sw-dots${home ? " home" : ""}`} role="tablist" aria-label="Teclados: mantené para editar" {...hold.on} onClick={home ? () => { haptic.select(); home(); } : undefined}>
      {ids.map((id, i) => (
        <button key={id} role="tab" aria-selected={i === at} aria-label={PAGE_NAMES[id]} onClick={home ? undefined : () => { if (i !== at) { haptic.select(); go(i); } }}>
          {/* the page you are on is the long one, as on Cal35's keypad */}
          <motion.i initial={false} animate={{ width: i === at ? 16 : 5, opacity: i === at ? 1 : 0.45 }} transition={springs.snappy} />
        </button>
      ))}
    </div>
  );
}

function Head({ id, extra, edit, children }: { id: PageId; extra?: ReactNode; edit: () => void; children?: ReactNode }) {
  const hold = useHold(edit);
  return (
    <header className="sw-head" {...hold.on}>
      <b>{PAGE_NAMES[id]}</b>
      {extra && <span>{extra}</span>}
      {children}
    </header>
  );
}

// ----- Apple's controls, in the keypad's dark -----

const keepFocus = { onPointerDown: (e: RPE) => e.preventDefault(), onMouseDown: (e: React.MouseEvent) => e.preventDefault() }; // a tap here leaves the phone's keyboard up

function Row({ label, sub, value, onClick, check, danger, disabled, keep, children }: { label: ReactNode; sub?: ReactNode; value?: ReactNode; onClick?: () => void; check?: boolean; danger?: boolean; disabled?: boolean; keep?: boolean; children?: ReactNode }) {
  const cls = `sw-row${danger ? " danger" : ""}${keep ? " sw-keep" : ""}${disabled ? " off" : ""}`;
  const inner = (
    <>
      <span className="sw-label">{label}{sub && <small>{sub}</small>}</span>
      {value !== undefined && <span className="sw-value">{value}</span>}
      {children}
      {check !== undefined && <span className={`sw-check${check ? " on" : ""}`}>{check && <IcCheck />}</span>}
    </>
  );
  return onClick ? (
    <button className={cls} disabled={disabled} onClick={() => { haptic.select(); onClick(); }}>{inner}</button>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

function Switch({ on, set, label, disabled }: { on: boolean; set: (on: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={`sw-switch${on ? " on" : ""}`} {...keepFocus} onClick={() => { haptic.select(); set(!on); }}>
      <motion.i initial={false} animate={{ x: on ? 20 : 0 }} transition={springs.snappy} />
    </button>
  );
}

function Stepper({ label, dec, inc, canDec = true, canInc = true }: { label: string; dec: () => void; inc: () => void; canDec?: boolean; canInc?: boolean }) {
  return (
    <span className="sw-step">
      <button aria-label={`Menos: ${label}`} disabled={!canDec} {...keepFocus} onClick={() => { haptic.select(); dec(); }}><IcMinus /></button>
      <i />
      <button aria-label={`Más: ${label}`} disabled={!canInc} {...keepFocus} onClick={() => { haptic.select(); inc(); }}><IcPlus /></button>
    </span>
  );
}

type SegItem = { id: string; face: ReactNode; label: string };
/** Toggles side by side (bold, italic …): each its own. */
function Seg({ items, on, tap, label, disabled }: { items: SegItem[]; on: (id: string) => boolean; tap: (id: string) => void; label: string; disabled?: boolean }) {
  return (
    <div className="sw-seg" role="group" aria-label={label}>
      {items.map((x) => (
        <button key={x.id} className={on(x.id) ? "on" : ""} aria-pressed={on(x.id)} aria-label={x.label} disabled={disabled} {...keepFocus} onClick={() => { haptic.select(); tap(x.id); }}>{x.face}</button>
      ))}
    </div>
  );
}
/** One of several (the alignment): Apple's segmented control, its thumb sliding to the one picked on a spring. */
function Pick({ items, value, set, label, disabled }: { items: SegItem[]; value?: string; set: (id: string) => void; label: string; disabled?: boolean }) {
  const i = items.findIndex((x) => x.id === value);
  return (
    <div className="sw-seg one" role="radiogroup" aria-label={label}>
      <motion.i className="sw-thumb" style={{ width: `${100 / items.length}%` }} initial={false} animate={{ x: `${Math.max(0, i) * 100}%`, opacity: i < 0 ? 0 : 1 }} transition={springs.snappy} />
      {items.map((x) => (
        <button key={x.id} role="radio" aria-checked={x.id === value} aria-label={x.label} disabled={disabled} {...keepFocus} onClick={() => { haptic.select(); set(x.id); }}>{x.face}</button>
      ))}
    </div>
  );
}

const TONES: Tone[] = ["green", "amber", "blue", "red", "slate"];
const TONE_ES: Record<Tone, string> = { green: "Verde", amber: "Ámbar", blue: "Azul", red: "Rojo", slate: "Pizarra" };
function Swatches({ kind, value, set, disabled }: { kind: "fill" | "ink"; value?: Tone; set: (t: Tone | undefined) => void; disabled?: boolean }) {
  return (
    <div className="sw-swatches" role="radiogroup" aria-label={kind === "fill" ? "Relleno" : "Color del texto"}>
      {[undefined, ...TONES].map((t) => (
        <button key={t ?? "none"} role="radio" aria-checked={value === t} aria-label={t ? TONE_ES[t] : "Sin color"} disabled={disabled} className={`sw-sw ${kind}-${t ?? "none"}${value === t ? " on" : ""}`} {...keepFocus} onClick={() => { haptic.select(); set(t); }} />
      ))}
    </div>
  );
}

// ----- the pages -----

/** The cell (or range) picked: its table, its first cell's look, its name. */
function picked(st: BookState) {
  const s = st.sel;
  if (!s) return null;
  const t = st.table(s.t);
  const b = box(s);
  const cell: Cell = t.cells[key(b.r1, b.c1)] ?? { v: "" };
  const one = b.r2 === b.r1 && b.c2 === b.c1;
  return { s, t, b, cell, name: `${colName(b.c1)}${b.r1 + 1}${one ? "" : `:${colName(b.c2)}${b.r2 + 1}`}` };
}

export function SwPage({ id, st, model, edit }: { id: PageId; st: BookState; model: string; edit: () => void }) {
  if (id === "txt") return <TextPage st={st} edit={edit} />;
  if (id === "cel") return <CellPage st={st} edit={edit} />;
  if (id === "tab") return <TablePage st={st} edit={edit} />;
  if (id === "fil") return <RowsPage st={st} edit={edit} />;
  if (id === "ad") return <AdPage st={st} model={model} edit={edit} />;
  if (id === "ver") return <VersionsPage st={st} edit={edit} />;
  return null;
}

/** Teclado: the phone's own keyboard, as a page of the ring. Landing on it writes the cell picked with the keyboard,
 *  which comes up over this page and covers it exactly. Without a cell, or once the keyboard has gone, the page says
 *  what to do; a tap on it raises the keyboard. */
export function KbdPage({ st, up, write }: { st: BookState; up: boolean; write: () => void }) {
  const x = picked(st);
  return (
    <button className={`sw-kbd${up ? " up" : ""}`} disabled={!x} onClick={() => { haptic.select(); write(); }} aria-label={x ? `Escribir en ${x.name} con el teclado` : "Teclado: tocá una celda"}>
      <IcKeyboard />
      <b>{PAGE_NAMES.kbd}</b>
      <span>{x ? <>Tocá para escribir en <em>{x.name}</em></> : "Tocá una celda para escribir"}</span>
    </button>
  );
}

const STYLE: SegItem[] = [
  { id: "b", face: <b className="sw-glyph">B</b>, label: "Negrita" },
  { id: "i", face: <i className="sw-glyph">I</i>, label: "Cursiva" },
  { id: "u", face: <u className="sw-glyph">U</u>, label: "Subrayado" },
  { id: "s", face: <s className="sw-glyph">S</s>, label: "Tachado" },
];
const ALIGN: SegItem[] = [
  { id: "l", face: <IcAlign a="l" />, label: "A la izquierda" },
  { id: "c", face: <IcAlign a="c" />, label: "Al centro" },
  { id: "r", face: <IcAlign a="r" />, label: "A la derecha" },
];

/** Texto: how a cell's text looks. The words themselves are written on Teclado, the page next to Números. */
function TextPage({ st, edit }: { st: BookState; edit: () => void }) {
  const x = picked(st);
  const c = x?.cell;
  const num = !!x && typeof st.calc.value(x.t.id, x.b.r1, x.b.c1) === "number";
  return (
    <div className="sw-page">
      <Head id="txt" extra={x?.name} edit={edit} />
      <div className="sw-panel">
        <div className="sw-row sw-tools">
          <Seg label="Estilo" items={STYLE} disabled={!x} on={(k) => !!c?.[k as "b"]} tap={(k) => st.format({ [k]: !c?.[k as "b"] })} />
          <Pick label="Alineación" items={ALIGN} disabled={!x} value={x ? c?.al ?? (num ? "r" : "l") : undefined} set={(a) => st.format({ al: a as Cell["al"] })} />
        </div>
        <Row label="Ajustar el texto a la celda" disabled={!x}><Switch label="Ajustar el texto" disabled={!x} on={!!c?.wrap} set={(on) => st.format({ wrap: on })} /></Row>
        <Row label="Color" disabled={!x}><Swatches kind="ink" disabled={!x} value={c?.ink} set={(t) => st.format({ ink: t })} /></Row>
      </div>
    </div>
  );
}

const FORMATS: { f: Fmt; label: string; ex?: number }[] = [
  { f: "auto", label: "Automático" },
  { f: "num", label: "Número", ex: 1234.5 },
  { f: "crc", label: "Colones", ex: 1234500 },
  { f: "usd", label: "Dólares", ex: 1234.5 },
  { f: "pct", label: "Porcentaje", ex: 0.125 },
  { f: "text", label: "Texto" },
];

/** Celda: how its value shows (Numbers' Format, six at a glance), its decimals and its fill; Borrar in its title. */
function CellPage({ st, edit }: { st: BookState; edit: () => void }) {
  const x = picked(st);
  const now = x ? st.fmtNow() : undefined;
  const dp = x ? x.cell.dp ?? x.t.cols[x.b.c1]?.dp : undefined;
  const counts = now && now !== "auto" && now !== "text";
  return (
    <div className="sw-page">
      <Head id="cel" extra={x?.name} edit={edit}>
        <button className="sw-hact danger" disabled={!x} {...keepFocus} onClick={() => { haptic.select(); st.clear(); }}>Borrar</button>
      </Head>
      <div className="sw-panel">
        <div className="sw-fmts" role="radiogroup" aria-label="Formato">
          {FORMATS.map((f) => (
            <button key={f.f} role="radio" aria-checked={now === f.f} className={now === f.f ? "on" : ""} disabled={!x} {...keepFocus} onClick={() => { haptic.select(); st.format({ f: f.f }); }}>
              <b>{f.label}</b>
              <small>{f.ex !== undefined ? show(f.ex, f.f, f.f === "pct" ? 1 : undefined) : f.f === "text" ? "Abc" : "Como venga"}</small>
            </button>
          ))}
        </div>
        <Row label="Decimales" value={counts ? dp ?? "Auto" : "—"} disabled={!counts}>
          <Stepper label="decimales" canDec={!!counts && (dp ?? 2) > 0} canInc={!!counts && (dp ?? 0) < 6} dec={() => st.format({ dp: Math.max(0, (dp ?? 2) - 1) })} inc={() => st.format({ dp: Math.min(6, (dp ?? 0) + 1) })} />
        </Row>
        <Row label="Relleno" disabled={!x}><Swatches kind="fill" disabled={!x} value={x?.cell.fill} set={(t) => st.format({ fill: t })} /></Row>
      </div>
    </div>
  );
}

/** Tabla: its name (the phone's keyboard: its row stands on it, the double stack) and whether it shows, its header
 *  and footer rows three across, its stripes, a column's width. */
function TablePage({ st, edit }: { st: BookState; edit: () => void }) {
  const x = picked(st);
  const t: Table = x?.t ?? st.tables.find((y) => y.main) ?? st.tables[0];
  const c = x ? x.b.c1 : null;
  const set = (patch: Partial<Table>) => st.tableProps(t.id, patch);
  const name = useRef<HTMLInputElement>(null);
  const heads: { k: "hr" | "hc" | "fr"; label: string; aria: string; max: number }[] = [
    { k: "hr", label: "Filas", aria: "filas de encabezado", max: Math.min(5, t.rows - t.fr - 1) },
    { k: "hc", label: "Columnas", aria: "columnas de encabezado", max: Math.min(3, t.cols.length - 1) },
    { k: "fr", label: "Pie", aria: "filas de pie", max: Math.min(3, t.rows - t.hr - 1) },
  ];
  return (
    <div className="sw-page">
      <Head id="tab" extra={t.name} edit={edit} />
      <div className="sw-panel">
        <label className="sw-row sw-keep">
          <span className="sw-label">Nombre</span>
          <input
            ref={name}
            key={`${t.id}:${t.name}`}
            className="sw-input"
            defaultValue={t.name}
            enterKeyHint="done"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); name.current?.blur(); } }}
            onBlur={(e) => { if (e.target.value.trim() !== t.name) set({ name: e.target.value }); }}
          />
          <Switch label="Mostrar el nombre de la tabla" on={t.named !== false} set={(on) => set({ named: on })} />
        </label>
        <div className="sw-trio">
          {heads.map((h) => (
            <div key={h.k} className="sw-mini">
              <span className="sw-mini-l"><IcHeads k={h.k} />{h.label}</span>
              <span className="sw-mini-c">
                <b>{t[h.k]}</b>
                <Stepper label={h.aria} canDec={t[h.k] > 0} canInc={t[h.k] < h.max} dec={() => set({ [h.k]: t[h.k] - 1 })} inc={() => set({ [h.k]: t[h.k] + 1 })} />
              </span>
            </div>
          ))}
        </div>
        <Row label="Filas alternas"><Switch label="Filas alternas" on={!!t.stripes} set={(on) => set({ stripes: on })} /></Row>
        <Row label={c === null ? "Ancho de columna" : `Ancho de ${colName(c)}`} value={c === null ? "—" : `${t.cols[c].w} px`} disabled={c === null}>
          <Stepper
            label="ancho de columna"
            canDec={c !== null && t.cols[c].w > 48}
            canInc={c !== null && t.cols[c].w < 320}
            dec={() => c !== null && set({ cols: t.cols.map((k, i) => (i === c ? { ...k, w: Math.max(48, k.w - 12) } : k)) })}
            inc={() => c !== null && set({ cols: t.cols.map((k, i) => (i === c ? { ...k, w: Math.min(320, k.w + 12) } : k)) })}
          />
        </Row>
      </div>
    </div>
  );
}

type Act = { label: string; act: () => void; danger?: boolean };
/** A row of actions: its name, then its keys side by side (Numbers' Organize). */
function Acts({ label, acts, disabled }: { label: string; acts: Act[]; disabled?: boolean }) {
  return (
    <div className={`sw-row sw-acts${disabled ? " off" : ""}`}>
      <span className="sw-label">{label}</span>
      {acts.map((a) => (
        <button key={a.label} className={a.danger ? "danger" : ""} disabled={disabled} {...keepFocus} onClick={() => { haptic.select(); a.act(); }}>{a.label}</button>
      ))}
    </div>
  );
}

/** Filas y columnas: add, remove, sort, and group by a column (Numbers' categories), a row each. */
function RowsPage({ st, edit }: { st: BookState; edit: () => void }) {
  const x = picked(st);
  const grouped = !!x && x.t.cat !== undefined && x.t.cat === x.b.c1;
  return (
    <div className="sw-page">
      <Head id="fil" extra={x?.name} edit={edit} />
      <div className="sw-panel">
        <Acts label="Filas" disabled={!x} acts={[{ label: "Arriba", act: () => st.rows("above") }, { label: "Abajo", act: () => st.rows("below") }, { label: "Quitar", act: () => st.rows("remove"), danger: true }]} />
        <Acts label="Columnas" disabled={!x} acts={[{ label: "Izquierda", act: () => st.cols("left") }, { label: "Derecha", act: () => st.cols("right") }, { label: "Quitar", act: () => st.cols("remove"), danger: true }]} />
        <Acts label="Orden" disabled={!x} acts={[{ label: "A a Z", act: () => st.sort(1) }, { label: "Z a A", act: () => st.sort(-1) }]} />
        <Row label="Agrupar por esta columna" disabled={!x}><Switch label="Agrupar por esta columna" disabled={!x} on={grouped} set={(on) => st.group(on)} /></Row>
      </div>
    </div>
  );
}

/** Datos de AD: the company's figures for this model, live: a tap puts one where the formula wants a value. */
function AdPage({ st, model, edit }: { st: BookState; model: string; edit: () => void }) {
  const all = adChoices(model);
  const groups = [...new Set(all.map((x) => x.group))];
  const [g, setG] = useState(groups[0]);
  return (
    <div className="sw-page">
      <Head id="ad" extra={modelName(model)} edit={edit} />
      <div className="sw-panel">
        {/* the groups: a strip that runs to the panel's edges (CLAUDE.md, Strips) */}
        <div className="sw-chips">
          {groups.map((x) => (
            <button key={x} className={x === g ? "on" : ""} onClick={() => { setG(x); haptic.select(); }}>{x}</button>
          ))}
        </div>
        {all.filter((x) => x.group === g).map((x) => {
          const v = adValue(x.key);
          return (
            <Row
              key={x.key}
              label={x.label}
              value={typeof v === "number" ? show(v, x.key === "tc" || x.key.startsWith("casas") ? "num" : "crc", x.key === "tc" ? 2 : undefined) : "—"}
              disabled={!st.sel && !st.ed}
              onClick={() => putAd(st, x.key)}
            />
          );
        })}
      </div>
    </div>
  );
}

/** Versiones: the ones in sight (a tap shows one), what this one can do, the archived, and the chain. Nothing deletes. */
function VersionsPage({ st, edit }: { st: BookState; edit: () => void }) {
  const b = st.book, v = st.ver;
  const live = b.versions.filter((x) => !x.archived).sort((p, q) => p.t - q.t);
  const arch = b.versions.filter((x) => x.archived).sort((p, q) => p.t - q.t);
  const day = (t: number) => new Date(t).toLocaleString("es-CR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <div className="sw-page">
      <Head id="ver" extra={`${modelName(b.model)} · ${v.tag}`} edit={edit} />
      <div className="sw-panel">
        <h5 className="sw-sec">A la vista</h5>
        {live.map((x) => (
          <Row
            key={x.id}
            label={<>{x.locked && <IcLock />}{x.tag}</>}
            sub={`${x.id === b.current ? "Predeterminada · " : ""}${x.who}`}
            value={fmt(totalOf(b, x) ?? NaN, true)}
            check={x.id === st.vid}
            onClick={() => x.id !== st.vid && st.showVersion(x.id)}
          />
        ))}
        <h5 className="sw-sec">Esta versión · {v.tag}</h5>
        <Row label="Bloquear sus datos de AD" sub={v.locked ? `Desde el ${day(v.locked.t)}` : "Quedan con su valor de hoy"}>
          <Switch label="Bloquear sus datos de AD" on={!!v.locked} set={(on) => st.lock(v.id, on)} />
        </Row>
        <Row label="Dejarla como predeterminada" sub="Las demás se archivan" disabled={live.length < 2 || !!v.archived} onClick={() => st.merge(v.id)} />
        <Row label="Borrar" sub="Se archiva: nada se borra" danger disabled={live.length < 2 || !!v.archived} onClick={() => st.archive(v.id)} />
        {arch.length > 0 && <h5 className="sw-sec">Archivadas</h5>}
        {arch.map((x) => (
          <Row key={x.id} label={x.tag} sub={x.archived?.why === "merged" ? "Unida" : "Archivada"} check={x.id === st.vid} onClick={() => x.id !== st.vid && st.showVersion(x.id)} />
        ))}
        <h5 className="sw-sec">Historial · {b.chain.length}</h5>
        {[...b.chain].reverse().slice(0, 12).map((e) => (
          <Row key={e.seal} label={WHY_ES[e.why]} sub={`${e.who} · ${day(e.t)}${e.note ? ` · ${e.note}` : ""}`} value={e.v !== undefined ? fmt(e.v, true) : undefined} />
        ))}
      </div>
    </div>
  );
}

// ----- editing the pages: tiles, dragged into order, checked to show -----

const COLS = 3, GAP = 8, TILE_H = 58;

export function SwEdit({ layout, set, done }: { layout: SwLayout; set: (l: SwLayout) => void; done: () => void }) {
  const grid = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [order, setOrder] = useState(layout.order);
  const live = useRef(order);
  live.current = order;
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const tw = (w - GAP * (COLS - 1)) / COLS;
  const rows = Math.ceil(order.length / COLS);
  const slot = (i: number) => ({ x: (i % COLS) * (tw + GAP), y: Math.floor(i / COLS) * (TILE_H + GAP) });
  const toggle = (id: PageId) => {
    if (FIXED.includes(id)) return;
    set({ order: live.current, hidden: layout.hidden.includes(id) ? layout.hidden.filter((x) => x !== id) : [...layout.hidden, id] });
  };
  // the tile under the finger takes the place it is over; the others make room on their springs
  const over = (id: PageId, cx: number, cy: number) => {
    const col = Math.max(0, Math.min(COLS - 1, Math.floor(cx / (tw + GAP))));
    const row = Math.max(0, Math.min(rows - 1, Math.floor(cy / (TILE_H + GAP))));
    const to = Math.min(live.current.length - 1, row * COLS + col);
    const from = live.current.indexOf(id);
    if (to === from) return;
    const next = live.current.filter((x) => x !== id);
    next.splice(to, 0, id);
    live.current = next;
    setOrder(next);
    haptic.select();
  };
  return (
    <div className="sw-page sw-edit">
      <header className="sw-head">
        <b>Teclados</b>
        <span>Arrastrá para ordenar</span>
        <button className="sw-done" onClick={() => { set({ order: live.current, hidden: layout.hidden }); haptic.complete(); done(); }}>Listo</button>
      </header>
      <div className="sw-panel still">
        <div ref={grid} className="sw-tiles" style={{ height: rows * TILE_H + (rows - 1) * GAP }}>
          {w > 0 && order.map((id, i) => (
            <Tile key={id} id={id} i={i} at={slot(i)} w={tw} hidden={layout.hidden.includes(id)} fixed={FIXED.includes(id)} toggle={() => toggle(id)} over={over} drop={() => set({ order: live.current, hidden: layout.hidden })} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Tile({ id, i, at, w, hidden, fixed, toggle, over, drop }: { id: PageId; i: number; at: { x: number; y: number }; w: number; hidden: boolean; fixed: boolean; toggle: () => void; over: (id: PageId, cx: number, cy: number) => void; drop: () => void }) {
  const x = useMotionValue(at.x), y = useMotionValue(at.y);
  const g = useRef<{ id: number; px: number; py: number; x0: number; y0: number; moved: boolean } | null>(null);
  const place = useRef(at);
  place.current = at;
  const [lifted, setLifted] = useState(false);
  useEffect(() => {
    if (g.current?.moved) return; // the finger has it
    const a = animate(x, at.x, springs.snappy), b = animate(y, at.y, springs.snappy);
    return () => { a.stop(); b.stop(); };
  }, [at.x, at.y, x, y]);
  const end = () => {
    const s = g.current;
    g.current = null;
    if (!s?.moved) return;
    setLifted(false);
    animate(x, place.current.x, springs.snappy);
    animate(y, place.current.y, springs.snappy);
    drop();
  };
  return (
    <motion.div
      className={`sw-tile${hidden ? " off" : ""}${lifted ? " lifted" : ""}`}
      style={{ x, y, width: w, height: TILE_H, zIndex: lifted ? 3 : 1 }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest(".sw-tcheck")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        g.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x0: x.get(), y0: y.get(), moved: false };
      }}
      onPointerMove={(e) => {
        const s = g.current;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.px, dy = e.clientY - s.py;
        if (!s.moved && Math.hypot(dx, dy) < 6) return;
        if (!s.moved) { s.moved = true; setLifted(true); haptic.drag(); }
        x.set(s.x0 + dx);
        y.set(s.y0 + dy);
        over(id, s.x0 + dx + w / 2, s.y0 + dy + TILE_H / 2);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {/* the wobble is the inner element's: the outer one's transform is its place */}
      <div className="sw-tin" style={{ animationDelay: `${-(i % 4) * 0.07}s` }}>
        <span className="sw-ticon"><PageIcon id={id} /></span>
        <span className="sw-tname">{PAGE_NAMES[id]}</span>
        <button className={`sw-tcheck${hidden ? "" : " on"}${fixed ? " fixed" : ""}`} aria-label={fixed ? `${PAGE_NAMES[id]}: siempre a la vista` : hidden ? `Mostrar ${PAGE_NAMES[id]}` : `Ocultar ${PAGE_NAMES[id]}`} aria-pressed={!hidden} disabled={fixed} onClick={() => { haptic.select(); toggle(); }}>
          {!hidden && <IcCheck />}
        </button>
      </div>
    </motion.div>
  );
}

// ----- ⋮: what the chrome held -----

export type MoreItem = { label: string; value?: ReactNode; check?: boolean; act: () => void; danger?: boolean };
/** Apple's menu, from the ⋮ key in the card's lower left corner: it grows from the key on a spring. */
export function MoreMenu({ sections, bench, close, bottom, max }: { sections: MoreItem[][]; bench?: ReactNode; close: () => void; bottom: number; max: number }) {
  // leaving, it lets go at once: the tap after a choice lands on what is under it, not on a menu on its way out
  const present = useIsPresent();
  return (
    <>
      {present && <div className="sw-scrim" onPointerDown={close} />}
      <motion.div
        className="sw-menu"
        role="menu"
        style={{ bottom, maxHeight: max, transformOrigin: "18px 100%", pointerEvents: present ? "auto" : "none" }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.5, transition: springs.snappy }}
        transition={springs.popping}
      >
        {sections.filter((s) => s.length).map((sec, i) => (
          <div key={i} className="sw-msec">
            {sec.map((it) => (
              <button key={it.label} role="menuitem" className={`sw-mi${it.danger ? " danger" : ""}`} onClick={() => { close(); it.act(); }}>
                <span>{it.label}</span>
                {it.value !== undefined && <em>{it.value}</em>}
                {it.check !== undefined && <span className="sw-mcheck">{it.check && <IcCheck />}</span>}
              </button>
            ))}
          </div>
        ))}
        {bench && <div className="sw-msec bench">{bench}</div>}
      </motion.div>
    </>
  );
}

// ----- icons: square caps, mitred joins -----

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "square" as const, strokeLinejoin: "miter" as const };
const IcCheck = () => (<svg width="14" height="14" viewBox="0 0 24 24" {...S} strokeWidth={2.6} aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>);
const IcMinus = () => (<svg width="14" height="14" viewBox="0 0 24 24" {...S} strokeWidth={2.2} aria-hidden><path d="M5 12h14" /></svg>);
const IcPlus = () => (<svg width="14" height="14" viewBox="0 0 24 24" {...S} strokeWidth={2.2} aria-hidden><path d="M5 12h14M12 5v14" /></svg>);
const IcLock = () => (<svg className="sw-lock" width="12" height="12" viewBox="0 0 24 24" {...S} strokeWidth={2.2} aria-hidden><rect x="5" y="11" width="14" height="10" /><path d="M8 11V7.5a4 4 0 0 1 8 0V11" /></svg>);
const IcKeyboard = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" {...S} strokeWidth={1.4} aria-hidden><rect x="2.5" y="6" width="19" height="12" /><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M6 13.5h1M17 13.5h1M9 14h6" /></svg>
);
/** A table with its header row, header column or footer row filled. */
function IcHeads({ k }: { k: "hr" | "hc" | "fr" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" {...S} strokeWidth={1.3} aria-hidden>
      <rect x="1.5" y="1.5" width="11" height="11" />
      {k === "hr" ? <rect x="1.5" y="1.5" width="11" height="3.5" fill="currentColor" /> : k === "hc" ? <rect x="1.5" y="1.5" width="3.5" height="11" fill="currentColor" /> : <rect x="1.5" y="9" width="11" height="3.5" fill="currentColor" />}
    </svg>
  );
}
function IcAlign({ a }: { a: "l" | "c" | "r" }) {
  const lines = [16, 10, 16, 8];
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" {...S} strokeWidth={1.8} aria-hidden>
      {lines.map((len, i) => {
        const x0 = a === "l" ? 2 : a === "r" ? 18 - len : 10 - len / 2;
        return <path key={i} d={`M${x0} ${4 + i * 4}h${len}`} />;
      })}
    </svg>
  );
}
function PageIcon({ id }: { id: PageId }) {
  if (id === "num") return <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden>{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={2 + c * 7} y={2 + r * 7} width="4.5" height="4.5" />))}</svg>;
  if (id === "fx") return <span className="sw-tglyph fx">fx</span>;
  if (id === "txt") return <span className="sw-tglyph">Aa</span>;
  if (id === "ad") return <span className="sw-tglyph ad">AD</span>;
  if (id === "cel") return <svg width="22" height="22" viewBox="0 0 22 22" {...S} strokeWidth={1.6} aria-hidden><rect x="2.5" y="5.5" width="17" height="11" /><path d="M2.5 11h17M11 5.5v11" /><rect x="11" y="11" width="8.5" height="5.5" fill="currentColor" stroke="none" /></svg>;
  if (id === "tab") return <svg width="22" height="22" viewBox="0 0 22 22" {...S} strokeWidth={1.6} aria-hidden><rect x="2.5" y="3.5" width="17" height="15" /><path d="M2.5 8.5h17M2.5 13.5h17M8 3.5v15" /></svg>;
  if (id === "fil") return <svg width="22" height="22" viewBox="0 0 22 22" {...S} strokeWidth={1.6} aria-hidden><path d="M2.5 5.5h11M2.5 11h11M2.5 16.5h11M17.5 8v6M14.5 11h6" /></svg>;
  return <svg width="22" height="22" viewBox="0 0 22 22" {...S} strokeWidth={1.6} aria-hidden><rect x="6.5" y="2.5" width="13" height="11" /><path d="M4.5 5.5v10h12M2.5 8.5v10h12" /></svg>;
}
