"use client";

// Quiver: the Library screen of quiver.ai on Marcos's iPhone (27 Dec), redrawn from his screenshot at its own size,
// 420 px wide, with the icons themselves from his library. A vvt: the page runs up under the island. The two bars
// stay put and only the folders scroll. Sets are carried by their header and icons by themselves (useCarry), the nine
// dots open a set out, and a tap on an icon that Quiver animated plays its animation. What the page changes lasts
// while it is open. The top bar, Files and Chats, the people and Feedback answer the press and lead nowhere yet.
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import { animate, AnimatePresence, motion, motionValue } from "motion/react";
import { useVvvCorner, Vvt } from "@/components/vvv/Vvv";
import { haptic } from "@/lib/histok/haptic";
import { springs } from "@/lib/histok/springs";
import { Changes } from "./Changes";
import { useFlow, useHeight, useOutline } from "./flow";
import { folderOf, LIBRARY, move, newFolder, OPEN, setOf, tidy, type FolderM, type IconM, type Kind, type SetM, type Target } from "./model";

function Icon({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      {children}
    </svg>
  );
}

function Key({ className, label, children, style, onClick, expanded }: { className: string; label?: string; children: ReactNode; style?: CSSProperties; onClick?: () => void; expanded?: boolean }) {
  return (
    <motion.button type="button" className={className} aria-label={label} aria-expanded={expanded} style={style} onClick={onClick} whileTap={{ scale: 0.94 }} transition={springs.snappy}>
      {children}
    </motion.button>
  );
}

function Feedback() {
  const corner = useVvvCorner(8, 8, 6);
  return (
    <Key className="qv-feedback" style={{ borderBottomRightRadius: corner }}>
      Feedback
    </Key>
  );
}

// ---------- a set ----------
const SHOWN = 5;
const DOTS = [3, 8, 13];

/** What the page is doing, as the folders and sets need to know it. */
type Doing = {
  hole: string | null; // carried: its place is kept, empty
  ghost: { icon?: IconM; set?: SetM; from: string } | null; // what is being carried out of `from`: its element stays, out of the way, because the finger is on it
  over: string | null; // a minimized folder under a carried set
  asked: string | null; // the icon the question is about
};

function Set({ set, open, doing, onOpen }: { set: SetM; open: boolean; doing: Doing; onOpen: (id: string) => void }) {
  const card = useRef<HTMLElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  // closed, only what shows is on the page; closing, the rest stays until it has gone back under the dots
  const [full, setFull] = useState(open);
  if (open && !full) setFull(true);
  useEffect(() => {
    if (open || !full) return;
    const t = window.setTimeout(() => setFull(false), 700);
    return () => window.clearTimeout(t);
  }, [open, full]);
  useOutline(card, edge);
  useFlow(body);

  const n = open ? set.icons.length : Math.min(SHOWN, set.icons.length);
  const cols = open ? 6 : 3;
  const at = (i: number): CSSProperties => ({ gridArea: `${Math.floor(i / cols) + 1} / ${(i % cols) + 1}` });
  const icons = full ? set.icons : set.icons.slice(0, SHOWN + 2);
  const ghost = doing.ghost?.icon && doing.ghost.from === set.id && !set.icons.some((c) => c.id === doing.ghost?.icon?.id) ? doing.ghost.icon : null;
  const tile = (icon: IconM, i: number, gone = false) => (
    <div
      key={icon.id}
      data-flow={icon.id}
      data-icon={i < n && !gone ? "" : undefined}
      data-born={i >= SHOWN ? "" : undefined}
      data-under={i >= n ? "" : undefined}
      className={`qv-tile${gone ? " gone" : ""}${doing.hole === icon.id ? " hole" : ""}${doing.asked === icon.id ? " asked" : ""}`}
      style={at(Math.min(i, n))}
      role="img"
      aria-label={icon.name}
      aria-hidden={i >= n || gone}
      dangerouslySetInnerHTML={icon.html}
    />
  );
  return (
    <section ref={card} data-flow={set.id} data-set={set.id} className={`qv-set${open ? " open" : ""}${doing.hole === set.id ? " hole" : ""}${doing.ghost?.set?.id === set.id && doing.hole !== set.id ? " gone" : ""}`}>
      <div ref={edge} className="qv-edge" />
      <h2 data-grip="">
        <Icon size={14}><circle cx="8" cy="8" r="6.6" /><ellipse cx="8" cy="8" rx="2.9" ry="6.6" /><path d="M1.6 8H14.4" /></Icon>
        <span>{set.name}</span>
      </h2>
      <div ref={body} className="qv-body" data-flowbox="">
        <div className="qv-tiles">
          {/* one list, so the icon that is leaving stays the same element, under the finger */}
          {[...icons.map((icon, i) => tile(icon, i)), ...(ghost ? [tile(ghost, 0, true)] : [])]}
          <div data-flow="more" className="qv-cell" style={at(n)}>
            <Key className="qv-more" label={open ? `Fewer of ${set.name}` : `All of ${set.name}`} expanded={open} onClick={() => onOpen(set.id)}>
              <svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" aria-hidden="true">
                {DOTS.flatMap((y) => DOTS.map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.75" />))}
              </svg>
            </Key>
          </div>
        </div>
        <p data-flow="count">{set.icons.length} {set.icons.length === 1 ? "icon" : "icons"}</p>
      </div>
    </section>
  );
}

// ---------- a folder ----------
// Its name, who it is shared with, and the key that folds it down to that one line. The sets inside never change size:
// the folder closes over them, and what is below comes up with its edge. The icons of its keys were drawn in Quiver.
function Folder({ folder, open, openSets, least, doing, onFold, onOpen }: { folder: FolderM; open: boolean; openSets: Record<string, boolean>; least: number; doing: Doing; onFold: (id: string) => void; onOpen: (id: string) => void }) {
  const held = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  useHeight(held, open, least);
  useFlow(grid, true);
  const { name, sets } = folder;
  const ghost = doing.ghost?.set && doing.ghost.from === folder.id && !sets.some((s) => s.id === doing.ghost?.set?.id) ? doing.ghost.set : null;
  return (
    // one just made grows in under the key that made it, pushing the others down
    <motion.div className="qv-slot" data-folder={folder.id} initial={folder.made ? { height: 0 } : false} animate={{ height: "auto" }} exit={{ height: 0 }} transition={springs.expanding}>
      <section className={`qv-folder${doing.over === folder.id ? " over" : ""}`}>
        <header>
          <h2>{name}</h2>
          <Key className="qv-people" label="People">
            <Icon><path d="M8.65 5.4a2.65 2.65 0 1 0-5.3 0 2.65 2.65 0 1 0 5.3 0Z M1.6 13.1v-.35A2.75 2.75 0 0 1 4.35 10h3.3a2.75 2.75 0 0 1 2.75 2.75v.35 M10.5 3.85a2.35 2.35 0 0 1 0 4.7 M11.85 10.5h.05A2.5 2.5 0 0 1 14.4 13v.1" /></Icon>
          </Key>
          <Key className="qv-min" label={open ? `Minimize ${name}` : `Open ${name}`} expanded={open} onClick={() => onFold(folder.id)}>
            <motion.span initial={false} animate={{ rotate: open ? 0 : 180 }} transition={open ? springs.expanding : springs.shrinking}>
              <Icon size={14}><path d="M2.5 10.6 8 5.4 13.5 10.6" /></Icon>
            </motion.span>
          </Key>
        </header>
        <div ref={held} className="qv-held" style={OPEN[folder.id] === false ? SHUT : undefined} inert={!open}>
          <div>
            <div ref={grid} className="qv-grid" data-flowbox="">
              {(ghost ? [...sets, ghost] : sets).map((set) => <Set key={set.id} set={set} open={!!openSets[set.id]} doing={doing} onOpen={onOpen} />)}
            </div>
            {sets.length ? null : <p className="qv-empty">Empty</p>}
          </div>
        </div>
      </section>
    </motion.div>
  );
}
const SHUT: CSSProperties = { height: 0 };

// ---------- the question ----------
type Asked = { icon: string; before: FolderM[]; x: number; y: number; left: number; above: boolean };
const ASK_W = 272;

// It grows out of the icon it asks about and goes back into it. Not answering is not a yes: a tap elsewhere, a pull
// down, a swipe right or Escape puts the icon back, as Revert does.
function Question({ asked, onRevert, onConfirm }: { asked: Asked; onRevert: () => void; onConfirm: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onRevert(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onRevert]);
  const small = { opacity: 0, scale: 0.2 };
  return (
    <>
      <div className="qv-away" onClick={onRevert} />
      <div className="qv-ask-at" style={{ left: asked.left, top: asked.above ? undefined : asked.y + 38, bottom: asked.above ? `calc(100% - ${asked.y - 38}px)` : undefined }}>
        <motion.div
          className="qv-ask"
          role="alertdialog"
          aria-label="Did you mean to move this icon away from its set?"
          style={{ transformOrigin: `${asked.x - asked.left}px ${asked.above ? "calc(100% + 38px)" : "-38px"}` }}
          initial={small}
          animate={{ opacity: 1, scale: 1 }}
          exit={small}
          transition={springs.completing}
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={{ left: 0.05, top: 0.05, right: 0.8, bottom: 0.8 }}
          onDragEnd={(_, i) => { if (Math.max(i.offset.x, i.offset.y) > 70 || Math.max(i.velocity.x, i.velocity.y) > 600) onRevert(); }}
        >
          <p>Did you mean to move this icon away from its set?</p>
          <div>
            <Key className="qv-no" onClick={onRevert}>Revert</Key>
            <Key className="qv-yes" onClick={onConfirm}>Confirm</Key>
          </div>
        </motion.div>
      </div>
    </>
  );
}

// ---------- carrying ----------
type State = {
  base: FolderM[]; // the library as it stands
  carried: { kind: Kind; id: string; from: string; seq: number } | null;
  held: boolean; // the finger is still down
  target: Target | null;
  least: { folder: string; h: number } | null;
  asked: Asked | null;
  openFolders: Record<string, boolean>;
  openSets: Record<string, boolean>;
};
const HOLD = 180; // ms a finger rests before the thing comes up; sooner, it is a tap or a scroll
const SLACK = 8; // px it may drift meanwhile
const RAISE = 62; // px the icon's box rides above the finger
const EDGE = 70; // px from the list's ends where carrying scrolls it

const inside = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
const same = (a: Target | null, b: Target | null) => JSON.stringify(a) === JSON.stringify(b);
const START: State = { base: LIBRARY, carried: null, held: false, target: null, least: null, asked: null, openFolders: OPEN, openSets: {} };

/** The library as it would be if the finger let go now. Over the Create key or a minimized folder, the thing's place stays its own until it does. */
const tried = (base: FolderM[], carried: State["carried"], target: Target | null) =>
  carried && target && target.at !== "create" && target.at !== "closed" ? move(base, carried.kind, carried.id, target, carried.seq) : base;

function useCarry(rootRef: RefObject<HTMLDivElement | null>, scrollRef: RefObject<HTMLElement | null>, carryRef: RefObject<HTMLDivElement | null>) {
  const [state, setState] = useState(START);
  const live = useRef(START);
  const put = useCallback((p: Partial<State>) => { live.current = { ...live.current, ...p }; setState(live.current); }, []);
  const seq = useRef(0);
  const lifted = useRef(false);
  const quiet = useRef(0); // until then, the click that ends a hold does nothing

  // A finger that carries something must not scroll the page. The browser asks at the first move, so the answer has to
  // be listening from the start, and not passively.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const stop = (e: TouchEvent) => { if (lifted.current && e.cancelable) e.preventDefault(); };
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, [rootRef]);

  const view = (s: State) => tried(s.base, s.carried, s.target);

  /** The box that carries it, centred at (x, y) in the page's own box. */
  const box = (from: HTMLElement, kind: Kind) => {
    const el = carryRef.current!;
    const w = from.offsetWidth, h = from.offsetHeight;
    // its icons' ids get another first letter: masks that pointed at the hidden originals would draw nothing
    const shell = document.createElement("div");
    shell.innerHTML = from.outerHTML.replace(/\bq(?=\d+_\d+_)/g, "c");
    const copy = shell.firstElementChild as HTMLElement;
    copy.removeAttribute("style");
    copy.classList.remove("hole", "asked");
    copy.querySelectorAll<HTMLElement>("[data-under], .gone").forEach((e) => e.remove());
    el.className = `qv-carry ${kind}`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.replaceChildren(copy);
    return { w, h, x: 0, y: 0, scale: motionValue(1), turn: motionValue(0), draw() { el.style.transform = `translate(${this.x - w / 2}px,${this.y - h / 2}px) rotate(${this.turn.get()}deg) scale(${this.scale.get()})`; } };
  };
  type Box = ReturnType<typeof box>;
  const placeOf = (id: string) => {
    const f = live.current.base.find((x) => x.sets.some((s) => s.id === id || s.icons.some((c) => c.id === id)));
    return f ? rootRef.current?.querySelector<HTMLElement>(`[data-folder="${f.id}"] [data-flow="${id}"]:not(.gone)`) : null;
  };

  /** It flies to its place, wherever that is by now, and is that thing again. */
  const land = (b: Box, then?: () => void) => {
    const { id } = live.current.carried!;
    const x0 = b.x, y0 = b.y, s0 = b.scale.get();
    const p = motionValue(0);
    animate(b.turn, 0, springs.completing);
    let done = false;
    animate(p, 1, { ...springs.completing, onComplete: () => { done = true; } });
    const step = () => {
      const place = placeOf(id), r = place?.getBoundingClientRect(), o = rootRef.current?.getBoundingClientRect();
      if (r && o) {
        const t = p.get();
        b.x = x0 + (r.left + r.width / 2 - o.left - x0) * t;
        b.y = y0 + (r.top + r.height / 2 - o.top - y0) * t;
        b.scale.set(s0 + (r.width / b.w - s0) * t);
        b.draw();
      }
      if (!done) { requestAnimationFrame(step); return; }
      flushSync(() => put({ carried: null }));
      carryRef.current?.replaceChildren();
      then?.();
    };
    requestAnimationFrame(step);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    const s = live.current;
    if (s.carried || s.asked || !e.isPrimary || e.button) return;
    const on = (e.target as Element).closest<HTMLElement>("[data-icon], [data-grip]");
    const kind: Kind = on?.dataset.icon !== undefined ? "icon" : "set";
    const el = kind === "icon" ? on : on?.closest<HTMLElement>("[data-set]");
    if (!el) return;
    const id = el.dataset.flow!;
    const pid = e.pointerId, touch = e.pointerType !== "mouse";
    let fx = e.clientX, fy = e.clientY;
    const sx = fx, sy = fy;
    let up = false, b: Box | null = null, dx = motionValue(0), dy = motionValue(0);
    let hover = 0, hovered = "", ax = 0, ay = 0;

    const lift = () => {
      const o = rootRef.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
      const from = kind === "icon" ? setOf(s.base, id)!.id : folderOf(s.base, id)!.id;
      up = lifted.current = true;
      seq.current++;
      haptic.drag();
      b = box(el, kind);
      dx = motionValue(r.left + r.width / 2 - fx);
      dy = motionValue(r.top + r.height / 2 - fy);
      const held = el.closest<HTMLElement>(".qv-held");
      put({ carried: { kind, id, from, seq: seq.current }, held: true, target: null, least: kind === "set" && held ? { folder: from, h: held.offsetHeight } : null });
      if (kind === "icon") {
        animate(dx, 0, springs.snappy);
        animate(dy, -RAISE, springs.snappy);
        animate(b.scale, 1.25, springs.popping);
        animate(b.turn, [0, 7, -7, 0], { duration: 0.36, repeat: Infinity, ease: "easeInOut" });
      } else {
        const k = 0.8;
        animate(dx, dx.get() * k, springs.snappy);
        animate(dy, dy.get() * k, springs.snappy);
        animate(b.scale, k, springs.snappy);
      }
      const step = () => {
        if (!up || !b) return;
        b.x = fx + dx.get() - o.left;
        b.y = fy + dy.get() - o.top;
        b.draw();
        roll();
        aim();
        requestAnimationFrame(step);
      };
      step();
    };
    // near the list's ends it scrolls, faster the nearer
    const roll = () => {
      const sc = scrollRef.current!, r = sc.getBoundingClientRect();
      const y = kind === "icon" ? fy - RAISE : fy;
      const v = y < r.top + EDGE ? -(r.top + EDGE - y) : fy > r.bottom - EDGE ? fy - (r.bottom - EDGE) : 0;
      if (v) sc.scrollTop += Math.max(-10, Math.min(10, v * 0.14));
    };
    const find = (): Target | null => {
      const st = live.current, page = rootRef.current!, list = scrollRef.current!.getBoundingClientRect();
      const x = fx, y = kind === "icon" ? fy - RAISE : fy; // an icon is aimed by its box, which is what shows
      if (y < list.top || y > list.bottom) return null;
      if (inside(page.querySelector(".qv-new")!.getBoundingClientRect(), x, y)) return { at: "create" };
      for (const slot of page.querySelectorAll<HTMLElement>("[data-folder]")) {
        const r = slot.getBoundingClientRect(), folder = slot.dataset.folder!;
        if (y < r.top || y >= r.bottom) continue;
        if (!st.openFolders[folder]) return { at: "closed", folder };
        const grid = slot.querySelector<HTMLElement>(".qv-grid")!, g = grid.getBoundingClientRect();
        const now = view(st).find((f) => f.id === folder);
        if (!now) return st.target;
        const els = [...grid.querySelectorAll<HTMLElement>(":scope > [data-set]:not(.gone)")];
        if (kind === "icon") {
          if (!st.base.find((f) => f.id === folder)?.sets.length) return { at: "fresh", folder };
          for (const c of els) {
            if (!inside(c.getBoundingClientRect(), x, y)) continue;
            const t = c.querySelector(".qv-tiles")!.getBoundingClientRect(), open = c.classList.contains("open"), cols = open ? 6 : 3;
            const others = now.sets.find((q) => q.id === c.dataset.set)!.icons.filter((i) => i.id !== id).length;
            const col = Math.max(0, Math.min(cols - 1, Math.floor(((x - t.left) / t.width) * cols)));
            const row = Math.max(0, Math.floor((y - t.top) / (t.width / cols)));
            return { at: "set", set: c.dataset.set!, index: Math.min(row * cols + col, others, open ? Infinity : SHOWN - 1) };
          }
          return st.target?.at === "set" ? st.target : null;
        }
        // a set takes the place of the one it is over; where they are laid out, not where they are on their way
        for (let i = 0; i < els.length; i++) {
          const c = els[i], l = g.left + c.offsetLeft, t = g.top + c.offsetTop;
          if (x < l || x > l + c.offsetWidth || y < t || y > t + c.offsetHeight) continue;
          return c.dataset.set === id ? st.target : { at: "folder", folder, index: i };
        }
        return { at: "folder", folder, index: now.sets.filter((q) => q.id !== id).length };
      }
      return null;
    };
    const aim = () => {
      const st = live.current, t = find();
      // held over a minimized folder, it opens
      const shut = t?.at === "closed" ? t.folder : "";
      if (shut !== hovered) {
        window.clearTimeout(hover);
        hovered = shut;
        if (shut) hover = window.setTimeout(() => { haptic.select(); put({ openFolders: { ...live.current.openFolders, [shut]: true } }); }, 600);
      }
      if (same(t, st.target)) return;
      // things that just made room must not make the finger mean something else
      if (st.target && t && t.at === st.target.at && t.at === "folder" && Math.hypot(fx - ax, fy - ay) < 6) return;
      ax = fx; ay = fy;
      if (t?.at === "create") haptic.select();
      put({ target: t });
    };
    const drop = (cancelled: boolean) => {
      up = lifted.current = false;
      quiet.current = performance.now() + 400;
      window.clearTimeout(hover);
      const st = live.current, t = cancelled ? null : st.target;
      const base = t ? move(st.base, kind, id, t, st.carried!.seq) : st.base;
      const away = kind === "icon" && setOf(base, id)?.id !== st.carried!.from;
      const made = t?.at === "create" ? { [base[0].id]: true } : t?.at === "closed" && kind === "set" ? { [t.folder]: true } : {};
      haptic.complete();
      put({ base: tidy(base), held: false, target: null, least: null, openFolders: { ...st.openFolders, ...made } });
      land(b!, away ? () => ask(id, st.base) : undefined);
    };

    const moved = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      fx = ev.clientX; fy = ev.clientY;
      if (up) return;
      const d = Math.hypot(fx - sx, fy - sy);
      if (touch ? d > SLACK : false) end();
      else if (!touch && d > 4) lift();
    };
    const ended = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      end();
      if (up) drop(ev.type === "pointercancel");
    };
    const timer = touch ? window.setTimeout(lift, HOLD) : 0;
    const end = () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", moved);
      window.removeEventListener("pointerup", ended);
      window.removeEventListener("pointercancel", ended);
    };
    window.addEventListener("pointermove", moved);
    window.addEventListener("pointerup", ended);
    window.addEventListener("pointercancel", ended);
  };

  const ask = (icon: string, before: FolderM[]) => {
    const o = rootRef.current?.getBoundingClientRect(), r = placeOf(icon)?.getBoundingClientRect(), list = scrollRef.current?.getBoundingClientRect();
    if (!o || !r || !list) return;
    const x = r.left + r.width / 2 - o.left, y = r.top + r.height / 2 - o.top;
    put({ asked: { icon, before, x, y, left: Math.max(12, Math.min(o.width - ASK_W - 12, x - ASK_W / 2)), above: r.bottom + 170 > list.bottom } });
  };
  const confirm = () => { haptic.complete(); put({ asked: null }); };
  const revert = () => {
    const { asked } = live.current;
    const from = asked && placeOf(asked.icon), o = rootRef.current?.getBoundingClientRect();
    if (!asked || !from || !o) return;
    haptic.select();
    const r = from.getBoundingClientRect(), b = box(from, "icon");
    b.x = r.left + r.width / 2 - o.left;
    b.y = r.top + r.height / 2 - o.top;
    b.draw();
    from.style.setProperty("visibility", "hidden"); // its folder may be on its way out, holding it
    put({ asked: null, base: asked.before, carried: { kind: "icon", id: asked.icon, from: "", seq: 0 } });
    land(b);
  };

  const make = () => {
    if (live.current.carried) return;
    haptic.select();
    const base = newFolder(live.current.base, ++seq.current);
    put({ base, openFolders: { ...live.current.openFolders, [base[0].id]: true } });
  };
  const fold = useCallback((id: string) => { haptic.select(); const o = live.current.openFolders; put({ openFolders: { ...o, [id]: !o[id] } }); }, [put]);
  const openSet = useCallback((id: string) => {
    const set = live.current.base.flatMap((f) => f.sets).find((s) => s.id === id), o = live.current.openSets;
    if (!set || (!o[id] && set.icons.length <= SHOWN)) return;
    haptic.select();
    put({ openSets: { ...o, [id]: !o[id] } });
  }, [put]);
  const onClickCapture = (e: { stopPropagation(): void; preventDefault(): void }) => { if (performance.now() < quiet.current) { e.stopPropagation(); e.preventDefault(); } };
  return { state, seq, onPointerDown, onClickCapture, confirm, revert, make, fold, openSet };
}

// ---------- the page ----------
export function Quiver({ version = "" }: { version?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLElement>(null);
  const carry = useRef<HTMLDivElement>(null);
  // once the sets have scrolled, a line under the second bar marks where they are cut; at rest there is none, as there
  const cut = useRef<HTMLDivElement>(null);
  const c = useCarry(root, scroll, carry);
  const { base, carried, held, target, least, asked, openFolders, openSets } = c.state;
  const folders = useMemo(() => tried(base, carried, target), [base, carried, target]);
  const doing = useMemo<Doing>(() => {
    const out = held && carried;
    return {
      hole: carried?.id ?? null,
      ghost: out ? { from: carried.from, icon: carried.kind === "icon" ? setOf(base, carried.id)?.icons.find((i) => i.id === carried.id) : undefined, set: carried.kind === "set" ? base.flatMap((f) => f.sets).find((x) => x.id === carried.id) : undefined } : null,
      over: target?.at === "closed" ? target.folder : null,
      asked: asked?.icon ?? null,
    };
  }, [base, carried, held, target, asked]);
  const [log, setLog] = useState<DOMRect | null>(null);
  const closeLog = useCallback(() => setLog(null), []);
  const lit = target?.at === "create";

  return (
    <Vvt className="qv-frame">
      <div ref={root} className={`qv${held ? " carrying" : ""}`} onPointerDown={c.onPointerDown} onClickCapture={c.onClickCapture} onContextMenu={(e) => e.preventDefault()}>
        <header className="qv-top">
          <Key className="qv-side" label="Sidebar">
            <Icon size={18}><rect x="1.6" y="1.6" width="12.8" height="12.8" rx="2.2" /><path d="M5.8 1.6V14.4" /></Icon>
          </Key>
          <h1>
            <Icon size={18}>
              <path d="M4.6 3V10.2A1.5 1.5 0 0 0 6.1 11.7H13.5A1.5 1.5 0 0 0 15 10.2V4.9A1.5 1.5 0 0 0 13.5 3.4H10.2L8.7 1.4H6.1A1.5 1.5 0 0 0 4.6 2.9Z" />
              <path d="M4.6 4.3H2.5A1.5 1.5 0 0 0 1 5.8V13.1A1.5 1.5 0 0 0 2.5 14.6H10.4A1.5 1.5 0 0 0 11.9 13.1V11.7" />
            </Icon>
            Library
          </h1>
          <Key className="qv-import">Import</Key>
        </header>

        <div className="qv-tools">
          <div className="qv-seg">
            <Key className="on">Files</Key>
            <Key className="">Chats</Key>
          </div>
          <Key className="qv-fav" label="Favorites">
            <Icon size={12.5}><path d="M8 14.2L2.3 8.4C.9 6.9 .9 4.6 2.3 3.2C3.8 1.8 6 1.9 7.3 3.4L8 4.2L8.7 3.4C10 1.9 12.2 1.8 13.7 3.2C15.1 4.6 15.1 6.9 13.7 8.4Z" /></Icon>
          </Key>
          <Key className="qv-view" label="View as list">
            <Icon size={14}><rect x="1.6" y="1.4" width="12.8" height="5.2" rx="1.6" /><rect x="1.6" y="9.4" width="12.8" height="5.2" rx="1.6" /></Icon>
          </Key>
        </div>

        <div ref={cut} className="qv-cut" />
        <main ref={scroll} className="qv-scroll" onScroll={(e) => { if (cut.current) cut.current.style.opacity = String(Math.min(1, Math.max(0, e.currentTarget.scrollTop / 13))); }}>
          <Key className="qv-new" onClick={c.make}>
            {/* it glows inside while something is held over it */}
            <motion.span className="qv-glow" initial={false} animate={lit ? { opacity: [0.55, 1, 0.55] } : { opacity: 0 }} transition={lit ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" } : springs.completing} />
            <Icon><path d="M1.9 3.8 3.2 2.5H6.6L8.4 4.3H13.1L14.1 5.3V12.6L13.2 13.5H2.8L1.9 12.6Z M6.3 8.9H9.7 M8 7.2V10.6" /></Icon>
            Create new folder
          </Key>
          <AnimatePresence initial={false}>
            {folders.map((folder) => (
              <Folder key={folder.id} folder={folder} open={!!openFolders[folder.id]} openSets={openSets} least={least?.folder === folder.id ? least.h : 0} doing={doing} onFold={c.fold} onOpen={c.openSet} />
            ))}
          </AnimatePresence>
          {version ? <button type="button" className="qv-version" onClick={(e) => { haptic.select(); setLog(e.currentTarget.getBoundingClientRect()); }}>Quiver {version}</button> : null}
        </main>
        <div ref={carry} className="qv-carry" aria-hidden="true" />
        <Feedback />
        <AnimatePresence>{asked ? <Question key="ask" asked={asked} onRevert={c.revert} onConfirm={c.confirm} /> : null}</AnimatePresence>
        <AnimatePresence>{log ? <Changes key="log" from={log} version={version} onClose={closeLog} /> : null}</AnimatePresence>
      </div>
    </Vvt>
  );
}
