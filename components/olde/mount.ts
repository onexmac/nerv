// Olde: an old-money menswear house under one roof, as a shop (Marcos, 21 Dec: "behave like a Nordstrom that
// gathers different brands under one roof"; "Old fashion luxury fashion app design. Editorial minimalist"). Plain
// DOM, so the portal and the Claude artifact run this same code. A vvt: the hero runs up under the island.
//
// Four places on the bar (the edit, the shop, the houses, the bag). A piece opens as a sheet laid over the frame:
// its picture is the tile's own element, carried there on a spring and home again (one thing, one element). The
// sheet leaves by a right swipe, a pull down at its top, a push on past its end, its close key or Escape. The fabric
// is behind the (i), as Marcos asked: the research stays one tap away, not in the way.
//
// Round two (21 Dec): sharp and flat, the facts in hairline cells, and a bench on top to compare type (A B C) and
// motion (1, Olde's own; 2, Updatr's: blocks that grow in from the bottom as they scroll up, a rubber band at the
// page's edges, and a picture pressed and held lifts up, slide up to open).
import { animate } from "motion";
import { haptic } from "@/lib/histok/haptic";
import { mountVvv } from "@/components/vvv/plain";
import { garment } from "./garments";
import { CLOTH } from "./palette";
import { CATS, GRADES, HOUSES, LOOKS, PRODUCTS, house, money, product, sizesOf, type Cat, type Look, type Product } from "./data";

type View = "edit" | "shop" | "houses" | "bag";
type Spring = { type: "spring"; stiffness: number; damping: number; mass?: number };

const TILE: Spring = { type: "spring", stiffness: 360, damping: 21, mass: 0.9 };
const SHEET: Spring = { type: "spring", stiffness: 240, damping: 30 };
const AWAY: Spring = { type: "spring", stiffness: 280, damping: 32 };
const BACK: Spring = { type: "spring", stiffness: 420, damping: 34 };
const FLY_OPEN: Spring = { type: "spring", stiffness: 120, damping: 18 };
const FLY_CLOSE: Spring = { type: "spring", stiffness: 150, damping: 22 };
const STRIP: Spring = { type: "spring", stiffness: 300, damping: 32 };
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- hairline icons: square caps, mitred joins ----------
const IC = `fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="square" stroke-linejoin="miter"`;
const ICON = {
  info: `<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M2 2H20V20H2Z" ${IC}/><path d="M11 9.5V16" ${IC}/><rect x="10.2" y="5.6" width="1.6" height="1.6" fill="currentColor"/></svg>`,
  close: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3L13 13M13 3L3 13" ${IC}/></svg>`,
  arrow: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M5 3H13V11" ${IC}/></svg>`,
  plus: `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2V12M2 7H12" ${IC}/></svg>`,
  minus: `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7H12" ${IC}/></svg>`,
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const nn = (i: number) => `0—${i + 1}`;

/** A piece's picture: the box keeps the place, the art inside is what gets carried. */
const art = (p: Product, cls = "") =>
  `<div class="od-artbox ${cls}"><div class="od-art" data-art="${p.id}">${garment(p.kind, p.cloth)}</div></div>`;

const card = (p: Product) => `
  <button class="od-card up grow" type="button" data-product="${p.id}">
    ${art(p)}
    <span class="od-card-house">${esc(house(p.house).name)}</span>
    <span class="od-card-name">${esc(p.name)}</span>
    <span class="od-card-price">${money(p.price)}</span>
  </button>`;

/** A look as a flat lay: each piece in its place on the table, the top layers over the shirt. */
const SLOT: Record<string, string> = {
  outer: "left:2%;top:3%;width:52%;z-index:3",
  top: "left:4%;top:5%;width:50%;z-index:3",
  topOver: "left:40%;top:2%;width:44%;z-index:4;transform:rotate(4deg)",
  shirt: "left:44%;top:2%;width:50%;z-index:2;transform:rotate(5deg)",
  bottom: "left:50%;top:38%;width:44%;z-index:1;transform:rotate(-3deg)",
  feet: "left:4%;top:62%;width:46%;z-index:5",
  accent: "left:36%;top:30%;width:22%;z-index:6;transform:rotate(9deg)",
};
const slotOf = (p: Product, hasOuter: boolean) =>
  p.kind === "coat" || p.kind === "blazer" ? "outer"
  : p.kind === "shirt" ? "shirt"
  : p.kind === "trousers" || p.kind === "cords" ? "bottom"
  : p.kind === "loafers" ? "feet"
  : p.kind === "tie" || p.kind === "scarf" ? "accent"
  : hasOuter ? "topOver" : "top";
const flatLay = (l: Look) => {
  const ps = l.pieces.map(product);
  const outer = ps.some((p) => p.kind === "coat" || p.kind === "blazer");
  return `<div class="od-lay od-field-${l.field}">${ps
    .map((p) => `<div class="od-lay-piece" style="${SLOT[slotOf(p, outer)]}">${garment(p.kind, p.cloth)}</div>`)
    .join("")}</div>`;
};
const lookTotal = (l: Look) => l.pieces.reduce((s, id) => s + product(id).price, 0);

// ---------- the bag, kept on this device ----------
type Line = { id: string; size: string; qty: number };
const BAG_KEY = "olde-bag";
const loadBag = (): Line[] => {
  try { const v = JSON.parse(localStorage.getItem(BAG_KEY) || "[]"); return Array.isArray(v) ? v.filter((l) => PRODUCTS.some((p) => p.id === l.id)) : []; } catch { return []; }
};
const saveBag = (b: Line[]) => { try { localStorage.setItem(BAG_KEY, JSON.stringify(b)); } catch { /* private mode: the bag lasts the visit */ } };

export interface Options { version?: string; /** the 1 2 motion switch, for the artifact */ bench?: boolean }

export function mountOlde(host: HTMLElement, opts: Options = {}): () => void {
  const { frame, stop: stopVvv } = mountVvv(host, { fit: "tall", radius: 28, gutter: 6, className: "od-frame" });
  const ground = frame.parentElement as HTMLElement;
  const page = document.createElement("main");
  page.className = "od";
  frame.appendChild(page);

  let view: View = "edit";
  let filter: { cat: Cat | null; house: string | null; sort: "rank" | "low" | "high" } = { cat: null, house: null, sort: "rank" };
  let bag = loadBag();
  const stops: (() => void)[] = [];

  // ---------- layers that sit on the frame: the bar, sheets, flights ----------
  const layers: HTMLElement[] = [];
  const fit = (el: HTMLElement) => {
    el.style.top = frame.style.top;
    el.style.bottom = frame.style.bottom;
    if (el.dataset.clip !== undefined) { el.style.clipPath = frame.style.clipPath; el.style.borderRadius = frame.style.borderRadius; }
  };
  const fitAll = () => layers.forEach(fit);
  const mo = new MutationObserver(fitAll);
  mo.observe(frame, { attributes: true, attributeFilter: ["style"] });
  const layer = (cls: string, clip = true) => {
    const el = document.createElement("div");
    el.className = cls;
    if (clip) el.dataset.clip = "";
    ground.appendChild(el);
    layers.push(el);
    fit(el);
    return el;
  };

  // the tray: the home bar's own white ground, cut square across the frame, its foot the frame's corners. It holds
  // what the bar needs beside it: the bag's pieces now (drag one out to take it from the bag), search when it comes.
  const barWrap = layer("od-barwrap");
  barWrap.innerHTML = `<div class="od-tray">
  <div class="od-tray-row"><div class="od-strip" data-strip><div class="od-track"><button type="button" class="od-tray-total" data-tab="bag"><span>Bag</span><b></b></button></div></div></div>
  <nav class="od-bar" aria-label="Olde">
    <span class="od-bar-lit" aria-hidden="true"></span>
    <button type="button" data-tab="edit">The edit</button>
    <button type="button" data-tab="shop">Shop</button>
    <button type="button" data-tab="houses">Houses</button>
    <button type="button" data-tab="bag">Bag<span class="od-count" hidden></span></button>
  </nav>
</div>`;
  const tray = barWrap.firstElementChild as HTMLElement;
  const trayRow = tray.querySelector(".od-tray-row") as HTMLElement;
  const trayStrip = trayRow.firstElementChild as HTMLElement;
  const trayTrack = trayStrip.firstElementChild as HTMLElement;
  const trayTotal = trayTrack.firstElementChild as HTMLElement;
  const bar = tray.querySelector(".od-bar") as HTMLElement;
  // the page keeps clear of the tray, however tall it is
  const trayRO = new ResizeObserver(() => ground.style.setProperty("--tray", `${tray.offsetHeight}px`));
  trayRO.observe(tray);
  const lit = bar.querySelector(".od-bar-lit") as HTMLElement;
  const flightLayer = layer("od-flight");

  const count = () => bag.reduce((s, l) => s + l.qty, 0);
  const paintCount = (pop = false) => {
    const el = bar.querySelector(".od-count") as HTMLElement;
    const n = count();
    el.hidden = n === 0;
    el.textContent = String(n);
    if (pop && n && !reduced()) animate(el, { scale: [1.5, 1] }, TILE);
    paintTray(pop);
  };

  // ---------- the tray's row: one small picture per piece in the bag, the total first ----------
  const ROW_H = 50;
  let rowH = 0, rowAnim: { stop(): void } | null = null;
  const lineKey = (l: Line) => `${l.id}|${l.size}`;
  function paintTray(grown = false) {
    const units = bag.flatMap((l) => Array.from({ length: l.qty }, (_, k) => ({ l, key: `${lineKey(l)}|${k}` })));
    (trayTotal.lastElementChild as HTMLElement).textContent = money(bag.reduce((t, l) => t + product(l.id).price * l.qty, 0));
    const have = new Map([...trayTrack.querySelectorAll<HTMLElement>(".od-thumb")].map((el) => [el.dataset.key!, el]));
    let prev: Element = trayTotal;
    for (const u of units) {
      let el = have.get(u.key);
      if (el) have.delete(u.key);
      else {
        const p = product(u.l.id);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "od-thumb";
        b.dataset.key = u.key;
        b.dataset.line = lineKey(u.l);
        b.dataset.product = p.id;
        b.setAttribute("aria-label", `${p.name}, size ${u.l.size}`);
        b.innerHTML = art(p);
        el = b;
        if (grown && rowH > 0 && !reduced()) animate(b, { scale: [0.4, 1], opacity: [0, 1] }, TILE);
      }
      if (prev.nextElementSibling !== el) prev.after(el);
      prev = el;
    }
    have.forEach((el) => el.remove());
    const want = units.length ? ROW_H : 0;
    if (want === rowH && rowAnim === null) { trayRow.style.height = `${rowH}px`; return; }
    rowAnim?.stop();
    const from = rowH;
    rowH = want;
    if (reduced()) { trayRow.style.height = `${want}px`; rowAnim = null; return; }
    rowAnim = animate(from, want, {
      type: "spring", stiffness: 300, damping: want ? 22 : 30,
      onUpdate: (v) => (trayRow.style.height = `${Math.max(0, v)}px`),
      onComplete: () => (rowAnim = null),
    });
  }
  let litAnim: { stop(): void } | null = null;
  const paintBar = (moveLit = true) => {
    bar.querySelectorAll<HTMLElement>("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === view));
    const on = bar.querySelector<HTMLElement>(`[data-tab="${view}"]`)!;
    const to = { x: on.offsetLeft, w: on.offsetWidth };
    litAnim?.stop();
    if (!moveLit || reduced() || !lit.style.width) {
      lit.style.transform = `translateX(${to.x}px)`;
      lit.style.width = `${to.w}px`;
      return;
    }
    const from = { x: new DOMMatrix(getComputedStyle(lit).transform).m41, w: lit.offsetWidth };
    litAnim = animate(0, 1, {
      ...TILE,
      onUpdate: (t) => {
        lit.style.transform = `translateX(${from.x + (to.x - from.x) * t}px)`;
        lit.style.width = `${from.w + (to.w - from.w) * t}px`;
      },
    });
  };

  // ---------- views ----------
  const hero = PRODUCTS.find((p) => p.id === "gs1")!;
  const tags: [string, string][] = [["gs1", "left:52%;top:47%"]];
  function editView() {
    const newIn = ["lf1", "zg1", "dk1", "ai2"].map(product);
    return `
      <section class="od-hero">
        <div class="od-hero-art">${garment(hero.kind, hero.cloth)}</div>
        <h1 class="od-mark up">Olde</h1>
        <p class="od-hero-line up">Winter 26 · Eleven houses, one roof</p>
        ${tags
          .map(([id, pos]) => {
            const p = product(id);
            return `<button class="od-tag up" type="button" style="${pos}" data-product="${p.id}"><span>${esc(house(p.house).name)}</span><b>${money(p.price)}</b></button>`;
          })
          .join("")}
      </section>
      <section class="od-sec">
        <header class="od-head up grow"><h2>The edit</h2><span>${LOOKS.length} looks</span></header>
        <div class="od-strip" data-strip><div class="od-track">
          ${LOOKS.map(
            (l, i) => `<button class="od-look up grow" type="button" data-look="${l.id}">
              ${flatLay(l)}
              <span class="od-look-n">${nn(i)}</span>
              <span class="od-look-title">${esc(l.title)}</span>
              <span class="od-look-meta">${l.pieces.length} pieces · ${money(lookTotal(l))}</span>
            </button>`,
          ).join("")}
        </div></div>
      </section>
      <section class="od-sec">
        <header class="od-head up grow"><h2>New in</h2><button type="button" class="od-link" data-tab="shop">Shop all ${ICON.arrow}</button></header>
        <div class="od-grid">${newIn.map(card).join("")}</div>
      </section>
      <section class="od-sec">
        <header class="od-head up grow"><h2>The houses</h2><button type="button" class="od-link" data-tab="houses">All eleven ${ICON.arrow}</button></header>
        <ol class="od-index">${HOUSES.slice(0, 5)
          .map((h, i) => `<li class="up grow"><button type="button" data-house="${h.id}"><span class="od-n">${nn(i)}</span><span class="od-index-name">${esc(h.name)}</span><span class="od-index-meta">${esc(h.place)}</span></button></li>`)
          .join("")}</ol>
      </section>
      ${foot()}`;
  }

  function shopView() {
    let list = PRODUCTS.filter((p) => (!filter.cat || p.cat === filter.cat) && (!filter.house || p.house === filter.house));
    if (filter.sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (filter.sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    const h = filter.house ? house(filter.house) : null;
    const sortLabel = { rank: "By house", low: "Price, low first", high: "Price, high first" }[filter.sort];
    return `
      <header class="od-title up"><h1>${h ? esc(h.name) : "Shop"}</h1><p>${h ? esc(h.line) : "Every piece, from every house."}</p></header>
      <div class="od-strip od-chips" data-strip><div class="od-track">
        ${h ? `<button type="button" class="od-chip on" data-clear-house>${esc(h.name)} ${ICON.close}</button>` : ""}
        <button type="button" class="od-chip${filter.cat ? "" : " on"}" data-cat="">All</button>
        ${CATS.map((c) => `<button type="button" class="od-chip${filter.cat === c ? " on" : ""}" data-cat="${c}">${c}</button>`).join("")}
      </div></div>
      <div class="od-bar2 up"><span>${list.length} ${list.length === 1 ? "piece" : "pieces"}</span><button type="button" data-sort>${sortLabel}</button></div>
      <div class="od-grid">${list.length ? list.map(card).join("") : `<p class="od-empty">Nothing here in ${esc(filter.cat ?? "")} yet. <button type="button" data-cat="">See everything</button></p>`}</div>
      ${foot()}`;
  }

  function housesView() {
    return `
      <header class="od-title up"><h1>Houses</h1><p>Eleven makers, ranked by how well they build. The grade is ours.</p></header>
      <ol class="od-index od-index-all">${HOUSES.map((h, i) => {
        const n = PRODUCTS.filter((p) => p.house === h.id);
        const from = Math.min(...n.map((p) => p.price));
        return `<li class="up grow"><button type="button" data-house="${h.id}">
          <span class="od-n">${nn(i)}</span>
          <span class="od-index-name">${esc(h.name)}</span>
          <span class="od-index-line">${esc(h.line)}</span>
          <span class="od-index-meta">${esc(h.place)} · Grade ${h.grade} · ${n.length} ${n.length === 1 ? "piece" : "pieces"} from ${money(from)}</span>
        </button></li>`;
      }).join("")}</ol>
      ${foot()}`;
  }

  function bagView() {
    if (!bag.length)
      return `
        <header class="od-title up"><h1>Bag</h1><p>Nothing in it yet.</p></header>
        <div class="od-empty-bag up"><p>Start with the edit: four looks, each a mix of houses.</p><button type="button" class="od-btn" data-tab="edit">See the edit</button></div>
        ${foot()}`;
    const sub = bag.reduce((s, l) => s + product(l.id).price * l.qty, 0);
    return `
      <header class="od-title up"><h1>Bag</h1><p>${count()} ${count() === 1 ? "piece" : "pieces"} from ${((n) => `${n} ${n === 1 ? "house" : "houses"}`)(new Set(bag.map((l) => product(l.id).house)).size)}.</p></header>
      <ul class="od-lines">${bag
        .map((l, i) => {
          const p = product(l.id);
          return `<li class="up"><button type="button" class="od-line-art" data-product="${p.id}" aria-label="${esc(p.name)}">${art(p)}</button>
            <div class="od-line-text"><span class="od-card-house">${esc(house(p.house).name)}</span><span class="od-card-name">${esc(p.name)}</span><span class="od-line-size">Size ${esc(l.size)}</span>
              <div class="od-qty"><button type="button" data-qty="${i}:-1" aria-label="One fewer">${ICON.minus}</button><span>${l.qty}</span><button type="button" data-qty="${i}:1" aria-label="One more">${ICON.plus}</button></div></div>
            <span class="od-line-price">${money(p.price * l.qty)}</span></li>`;
        })
        .join("")}</ul>
      <dl class="od-sum up"><div><dt>Subtotal</dt><dd>${money(sub)}</dd></div><div><dt>Delivery</dt><dd>Complimentary</dd></div><div class="od-sum-total"><dt>Total</dt><dd>${money(sub)}</dd></div></dl>
      <div class="od-checkout up"><button type="button" class="od-btn" data-checkout>Checkout</button><p class="od-note" hidden>This is a prototype: checkout isn't connected, and nothing is charged.</p></div>
      ${foot()}`;
  }

  const foot = () => `<footer class="od-foot up grow"><span class="od-foot-mark">Olde</span><span>Fewer, better things.</span><span class="od-small">Prototype · sample pieces and indicative UK prices</span></footer>`;

  // ---------- render, with the page building itself as it comes (upr) ----------
  function render(animateIn = true) {
    page.innerHTML = { edit: editView, shop: shopView, houses: housesView, bag: bagView }[view]();
    page.dataset.view = view;
    page.querySelectorAll<HTMLElement>("[data-strip]").forEach((s) => stops.push(strip(s)));
    if (animateIn) upr(page);
    grow.collect();
  }

  function upr(root: HTMLElement) {
    if (reduced()) return;
    const fr = frame.getBoundingClientRect();
    const pieces = [...root.querySelectorAll<HTMLElement>(".up")]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.top < fr.bottom && r.bottom > fr.top && r.right > fr.left && r.left < fr.right)
      // row by row down the page, right to left within a row
      .sort((a, b) => Math.round(a.r.top / 24) - Math.round(b.r.top / 24) || b.r.left - a.r.left);
    pieces.forEach(({ el }, i) => {
      el.style.opacity = "0";
      animate(el, { opacity: [0, 1], y: [32, 0], scale: [0.7, 1] }, { ...TILE, delay: Math.min(i * 0.045, 0.6), opacity: { duration: 0.24, delay: Math.min(i * 0.045, 0.6) } });
    });
  }

  function go(next: View, opts: { keepScroll?: boolean } = {}) {
    if (next === view && !opts.keepScroll) {
      frame.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
      return;
    }
    view = next;
    if (!opts.keepScroll) frame.scrollTop = 0;
    paintBar();
    render();
  }

  // ---------- strips: they run to the frame's edges, the gutter is padding inside, and they land on a piece on a spring
  function strip(el: HTMLElement): () => void {
    const track = el.firstElementChild as HTMLElement;
    let x = 0, base = 0, x0 = 0, y0 = 0, id = -1, lock: "x" | "y" | null = null, dragged = false;
    let anim: { stop(): void } | null = null;
    let samples: { x: number; t: number }[] = [];
    const max = () => Math.max(0, track.scrollWidth - el.clientWidth);
    const pad = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const stopsOf = () => [...new Set([...track.children].map((c) => Math.min((c as HTMLElement).offsetLeft - pad(), max())).concat(max()))].sort((a, b) => a - b);
    const set = (v: number) => {
      x = v;
      track.style.transform = `translateX(${-v}px)`;
    };
    const rubber = (v: number) => (v < 0 ? v * 0.32 : v > max() ? max() + (v - max()) * 0.32 : v);
    const settle = (v = 0) => {
      const target = Math.max(0, Math.min(max(), x + v * 220));
      const s = stopsOf();
      const to = s.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a), s[0]);
      anim?.stop();
      anim = animate(x, to, { ...STRIP, velocity: v * 1000, onUpdate: set });
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (id !== -1) return;
      anim?.stop();
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; base = x; lock = null; dragged = false;
      samples = [{ x: x, t: e.timeStamp }];
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!lock && Math.hypot(dx, dy) > 6) {
        lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (lock === "x") { el.setPointerCapture(id); dragged = true; }
      }
      if (lock !== "x") return;
      set(rubber(base - dx));
      samples.push({ x, t: e.timeStamp });
      if (samples.length > 6) samples.shift();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (lock !== "x") return;
      const last = samples[samples.length - 1], first = samples[0];
      // a finger that rested before letting go carries no fling
      const fresh = last && e.timeStamp - last.t < 80 && last.t - first.t > 0;
      settle(fresh ? (last.x - first.x) / (last.t - first.t) : 0);
    };
    const cancel = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; if (lock === "x") settle(); } };
    const click = (e: MouseEvent) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } };
    let wheelT = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      anim?.stop();
      set(Math.max(0, Math.min(max(), x + e.deltaX)));
      clearTimeout(wheelT);
      wheelT = window.setTimeout(() => settle(), 120);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    el.addEventListener("click", click, true);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { anim?.stop(); clearTimeout(wheelT); };
  }

  // where a picture sits inside its box: .od-art is inset 8% on every side. A flight aims there, not at the box, or
  // it lands 16% too big and snaps down when it's put back (Marcos, 21 Dec: "a weird janked snap" on the photo)
  const inner = (box: HTMLElement) => {
    const r = box.getBoundingClientRect();
    return new DOMRect(r.left + r.width * 0.08, r.top + r.height * 0.08, r.width * 0.84, r.height * 0.84);
  };

  // ---------- flights: the picture itself moves, along a spring, to a target re-read every frame ----------
  function fly(el: HTMLElement, from: DOMRect, to: () => DOMRect | null, spring: Spring, done: () => void, underBar = false) {
    const t0 = to();
    if (!t0 || reduced()) { done(); return; }
    // a picture going home to the page lands under the home bar, never over it
    const home = underBar;
    if (home) barWrap.style.zIndex = "65";
    const w = t0.width;
    flightLayer.appendChild(el);
    el.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${(w * 6) / 5}px;transform-origin:0 0`;
    const place = (p: number) => {
      const t = to() ?? t0;
      const g = flightLayer.getBoundingClientRect();
      const x = from.left + (t.left - from.left) * p - g.left;
      const y = from.top + (t.top - from.top) * p - g.top;
      const s = (from.width + (t.width - from.width) * p) / w;
      el.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    };
    place(0);
    requestAnimationFrame(() =>
      animate(0, 1, { ...spring, onUpdate: place, onComplete: () => { el.style.cssText = ""; if (home) barWrap.style.zIndex = ""; done(); } }),
    );
  }

  // ---------- sheets ----------
  type Sheet = { el: HTMLElement; scroll: HTMLElement; close: (how?: "down" | "right" | "up" | "key") => void };
  const sheets: Sheet[] = [];

  function openSheet(html: string, opts: { from?: HTMLElement; home?: HTMLElement; slot?: string; onOpen?: (s: Sheet) => void } = {}) {
    const el = layer("od-sheet");
    el.style.zIndex = String(20 + sheets.length);
    el.innerHTML = `<div class="od-sheet-scroll">${html}</div><button type="button" class="od-close" aria-label="Close">${ICON.close}</button>`;
    const scroll = el.firstElementChild as HTMLElement;
    let y = 0, x = 0, closing = false;
    const paint = () => (el.style.transform = `translate(${x}px,${y}px)`);

    // the picture, carried from where it was
    const src = opts.from;
    const home = opts.home ?? src?.parentElement ?? null;
    const slot = opts.slot ? (scroll.querySelector(opts.slot) as HTMLElement | null) : null;
    const carried = !!(src && home && slot && !reduced());

    const sheet: Sheet = { el, scroll, close };
    sheets.push(sheet);

    // in: the sheet rises from the frame's foot; the picture flies into its place as it comes
    y = el.offsetHeight;
    paint();
    animate(y, 0, { ...SHEET, onUpdate: (v) => { y = v; paint(); } });
    if (carried) {
      const from = src!.getBoundingClientRect();
      fly(src!, from, () => inner(slot!), FLY_OPEN, () => slot!.appendChild(src!));
    } else if (src && slot) {
      slot.appendChild(src);
    }
    opts.onOpen?.(sheet);
    haptic.select();

    function close(how: "down" | "right" | "up" | "key" = "key") {
      if (closing) return;
      closing = true;
      const i = sheets.indexOf(sheet);
      if (i >= 0) sheets.splice(i, 1);
      el.style.pointerEvents = "none";
      const W = el.offsetWidth, H = el.offsetHeight;
      const going = how === "right" ? { x: W, y: 0 } : how === "up" ? { x: 0, y: -H } : { x: 0, y: H };
      // the picture goes home if its home is in sight; otherwise it leaves with the sheet and is put back after
      const pic = src && home ? (slot?.querySelector(".od-art") as HTMLElement | null) : null;
      const visible = home && home.isConnected && inView(home);
      if (pic && visible) {
        const from = pic.getBoundingClientRect();
        fly(pic, from, () => (home.isConnected ? inner(home) : null), FLY_CLOSE, () => home.appendChild(pic), !barWrap.contains(home));
      }
      const fx = x, fy = y;
      animate(0, 1, {
        ...AWAY,
        onUpdate: (t) => { x = fx + (going.x - fx) * t; y = fy + (going.y - fy) * t; paint(); },
        onComplete: () => {
          if (pic && home && !pic.isConnected) home.appendChild(pic);
          else if (pic && home && pic.parentElement !== home && !visible) home.appendChild(pic);
          el.remove();
          layers.splice(layers.indexOf(el), 1);
        },
      });
    }

    // ways out: the key, Escape (below), a right swipe, a pull down at the top, a push on past the end
    (el.querySelector(".od-close") as HTMLElement).addEventListener("click", () => close("key"));
    let sx = 0, sy = 0, mode: "x" | "down" | "end" | "scroll" | null = null, atTop = false, atEnd = false;
    let trail: { v: number; t: number }[] = [];
    const lift = (d: number) => 200 * (1 - Math.exp((-0.6 * d) / 200));
    el.addEventListener("touchstart", (e) => {
      if (e.touches.length > 1) { if (mode && mode !== "scroll") settleBack(); mode = "scroll"; return; }
      const t = e.touches[0];
      sx = t.clientX; sy = t.clientY; mode = null; trail = [];
      atTop = scroll.scrollTop <= 0;
      atEnd = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 1;
      // Safari's own back swipe would leave the page: the left edge is ours while a sheet is open
      if (sx - el.getBoundingClientRect().left < 30 && !(e.target as HTMLElement).closest("button,a")) e.preventDefault();
    }, { passive: false });
    el.addEventListener("touchmove", (e) => {
      if (mode === "scroll" || e.touches.length > 1) return;
      const t = e.touches[0];
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (!mode) {
        if (Math.hypot(dx, dy) < 8) return;
        mode = Math.abs(dx) > Math.abs(dy) * 1.2 && dx > 0 ? "x" : dy > 0 && atTop ? "down" : dy < 0 && atEnd ? "end" : "scroll";
        if (mode === "scroll") return;
      }
      if (!e.cancelable) { mode = "scroll"; settleBack(); return; }
      e.preventDefault();
      if (mode === "x") x = Math.max(0, dx);
      else if (mode === "down") y = Math.max(0, dy);
      else y = -lift(Math.max(0, -dy));
      trail.push({ v: mode === "x" ? x : y, t: e.timeStamp });
      if (trail.length > 6) trail.shift();
      paint();
    }, { passive: false });
    const speed = (now: number) => {
      const a = trail[0], b = trail[trail.length - 1];
      return a && b && now - b.t < 80 && b.t > a.t ? (b.v - a.v) / (b.t - a.t) : 0;
    };
    el.addEventListener("touchend", (e) => {
      if (!mode || mode === "scroll") return;
      const v = speed(e.timeStamp);
      if (mode === "x" && (x > el.offsetWidth * 0.34 || v > 0.52)) haptic.select(), close("right");
      else if (mode === "down" && (y > 110 || v > 0.5)) haptic.select(), close("down");
      else if (mode === "end" && -y >= 130) haptic.select(), close("up");
      else settleBack();
      mode = null;
    });
    // the system took the touch: not a release, so back where it was
    el.addEventListener("touchcancel", () => { if (mode && mode !== "scroll") settleBack(); mode = null; });
    function settleBack() {
      const fx = x, fy = y;
      animate(0, 1, { ...BACK, onUpdate: (t) => { x = fx * (1 - t); y = fy * (1 - t); paint(); } });
    }
    return sheet;
  }

  const inView = (el: HTMLElement) => {
    const r = el.getBoundingClientRect(), f = frame.getBoundingClientRect();
    return r.bottom > f.top && r.top < f.bottom - 70 && r.right > f.left && r.left < f.right;
  };

  // ---------- a piece ----------
  function openProduct(id: string, from?: HTMLElement, held?: HTMLElement) {
    const p = product(id);
    const h = house(p.house);
    const sizes = sizesOf(p);
    let size = sizes.length === 1 ? sizes[0] : "";
    const near = PRODUCTS.filter((q) => q.id !== p.id && (LOOKS.some((l) => l.pieces.includes(p.id) && l.pieces.includes(q.id)) || q.house === p.house)).slice(0, 6);
    const own = from && (held || from.closest(".od-artbox")) ? from : undefined;
    const cloth = CLOTH[p.cloth];
    const html = `
      <div class="od-p-hero"><div class="od-artbox od-p-slot">${own ? "" : `<div class="od-art">${garment(p.kind, p.cloth)}</div>`}</div></div>
      <div class="od-cells">
        <div class="od-row"><div class="od-cell"><button type="button" class="od-p-house" data-house="${h.id}">${esc(h.name)}</button><h1 class="od-p-name">${esc(p.name)}</h1></div><div class="od-cell od-cell-price">${money(p.price)}</div></div>
        <div class="od-row od-row-colour"><div class="od-cell od-label">Colour</div><div class="od-cell od-swatch"><i style="--chip:${cloth.base}"></i>${esc(cloth.name)}</div><button type="button" class="od-info" aria-expanded="false" aria-label="Fabric and make">${ICON.info}</button></div>
        <div class="od-fabric" hidden><div class="od-fabric-in">
          <dl>
            <div><dt>Fabric</dt><dd>${esc(p.fabric)}</dd></div>
            <div><dt>Made in</dt><dd>${esc(p.made)}</dd></div>
            <div><dt>Branding</dt><dd>${esc(p.branding)}</dd></div>
            <div><dt>Grade</dt><dd>${h.grade} · ${esc(GRADES[h.grade])}</dd></div>
          </dl>
          <p>${esc(p.note)}</p>
          <p class="od-small">Indicative, from the house's own description.</p>
        </div></div>
        <div class="od-strip od-sizes" data-strip><div class="od-track"><span class="od-label">Size</span>${sizes
          .map((s) => `<button type="button" class="od-size${s === size ? " on" : ""}" data-size="${esc(s)}">${esc(s)}</button>`)
          .join("")}</div></div>
      </div>
      ${near.length ? `<section class="od-p-near"><header class="od-head"><h2>Wear it with</h2></header><div class="od-strip" data-strip><div class="od-track">${near
        .map((q) => `<button type="button" class="od-mini" data-product="${q.id}">${art(q)}<span class="od-card-house">${esc(house(q.house).name)}</span><span class="od-card-name">${esc(q.name)}</span><span class="od-card-price">${money(q.price)}</span></button>`)
        .join("")}</div></div></section>` : ""}
      <div class="od-p-foot"><button type="button" class="od-btn od-add"><span>Add to bag</span>${ICON.plus}</button></div>`;

    openSheet(html, {
      from: own,
      home: held,
      slot: ".od-p-slot",
      onOpen: (s) => {
        s.el.querySelectorAll<HTMLElement>("[data-strip]").forEach((el) => stops.push(strip(el)));
        const info = s.el.querySelector(".od-info") as HTMLElement;
        const fab = s.el.querySelector(".od-fabric") as HTMLElement;
        let fabAnim: { stop(): void } | null = null;
        info.addEventListener("click", () => {
          const open = info.getAttribute("aria-expanded") !== "true";
          info.setAttribute("aria-expanded", String(open));
          haptic.select();
          fabAnim?.stop();
          if (open) fab.hidden = false;
          const h1 = (fab.firstElementChild as HTMLElement).offsetHeight;
          const from = fab.offsetHeight;
          if (reduced()) { fab.hidden = !open; fab.style.height = ""; return; }
          fab.style.height = `${open ? 0 : from}px`;
          fabAnim = animate(open ? 0 : from, open ? h1 : 0, {
            ...(open ? { type: "spring", stiffness: 300, damping: 24 } : { type: "spring", stiffness: 420, damping: 38 }),
            onUpdate: (v) => (fab.style.height = `${Math.max(0, v)}px`),
            onComplete: () => { fab.style.height = ""; if (!open) fab.hidden = true; },
          });
        });
        s.el.querySelectorAll<HTMLElement>("[data-size]").forEach((b) =>
          b.addEventListener("click", () => {
            size = b.dataset.size!;
            s.el.querySelectorAll("[data-size]").forEach((o) => o.classList.toggle("on", o === b));
            haptic.select();
          }),
        );
        const add = s.el.querySelector(".od-add") as HTMLElement;
        const label = add.firstElementChild as HTMLElement;
        let t = 0;
        add.addEventListener("click", () => {
          if (!size) {
            haptic.error();
            label.textContent = "Choose a size";
            const row = s.el.querySelector(".od-sizes .od-track") as HTMLElement;
            if (!reduced()) animate(row, { x: [0, -8, 7, -5, 3, 0] }, { duration: 0.4 });
            return;
          }
          const line = bag.find((l) => l.id === p.id && l.size === size);
          if (line) line.qty++;
          else bag.push({ id: p.id, size, qty: 1 });
          saveBag(bag);
          haptic.complete();
          paintCount(true);
          label.textContent = `Added · size ${size}`;
          add.classList.add("done");
          clearTimeout(t);
          t = window.setTimeout(() => { label.textContent = "Add to bag"; add.classList.remove("done"); }, 1800);
          if (view === "bag") render(false);
        });
      },
    });
  }
  const clothName = (p: Product) => ({ camel: "Camel", navy: "Navy", ecru: "Ecru", charcoal: "Charcoal", grey: "Grey melange", olive: "Olive", bottle: "Bottle green", oxford: "Oxford blue", white: "White", chocolate: "Chocolate", sand: "Sand", burgundy: "Burgundy", black: "Black", taupe: "Taupe" })[p.cloth];

  // ---------- a look ----------
  function openLook(id: string) {
    const l = LOOKS.find((x) => x.id === id)!;
    const ps = l.pieces.map(product);
    const html = `
      <div class="od-l-hero">${flatLay(l)}</div>
      <div class="od-cells"><div class="od-row"><div class="od-cell"><p class="od-p-house">The edit · ${nn(LOOKS.indexOf(l))}</p><h1 class="od-p-name">${esc(l.title)}</h1><p class="od-l-line">${esc(l.line)}</p></div><div class="od-cell od-cell-price">${money(lookTotal(l))}</div></div></div>
      <header class="od-head od-l-head"><h2>Shop the look</h2><span>${ps.length} pieces</span></header>
      <ul class="od-lines od-l-lines">${ps
        .map((p) => `<li><button type="button" class="od-line-art" data-product="${p.id}" aria-label="${esc(p.name)}">${art(p)}</button>
          <button type="button" class="od-line-text" data-product="${p.id}"><span class="od-card-house">${esc(house(p.house).name)}</span><span class="od-card-name">${esc(p.name)}</span><span class="od-line-size">${esc(clothName(p))}</span></button>
          <span class="od-line-price">${money(p.price)}</span></li>`)
        .join("")}</ul>
      <div class="od-p-foot"><button type="button" class="od-btn od-tab-shop"><span>See the houses in it</span>${ICON.arrow}</button></div>`;
    openSheet(html, {
      onOpen: (s) => {
        s.el.querySelector(".od-tab-shop")!.addEventListener("click", () => {
          s.close("down");
          go("houses");
        });
      },
    });
  }

  // ---------- taps: one listener, on the native click ----------
  const onClick = (e: MouseEvent) => {
    // the click that ends a long press acts on nothing
    if (performance.now() < quietUntil) { e.preventDefault(); e.stopPropagation(); return; }
    const t = e.target as HTMLElement;
    const inSheet = t.closest(".od-sheet");
    const pr = t.closest<HTMLElement>("[data-product]");
    if (pr) {
      const pic = pr.querySelector<HTMLElement>(".od-art") ?? pr.parentElement?.querySelector<HTMLElement>(`.od-line-art .od-art[data-art="${pr.dataset.product}"]`) ?? undefined;
      openProduct(pr.dataset.product!, pic);
      return;
    }
    const lk = t.closest<HTMLElement>("[data-look]");
    if (lk) return openLook(lk.dataset.look!);
    const tab = t.closest<HTMLElement>("[data-tab]");
    if (tab && !inSheet) { haptic.select(); return go(tab.dataset.tab as View); }
    const hs = t.closest<HTMLElement>("[data-house]");
    if (hs) {
      haptic.select();
      if (inSheet) [...sheets].reverse().forEach((s) => s.close("down"));
      filter = { ...filter, house: hs.dataset.house!, cat: null };
      return go("shop", { keepScroll: view === "shop" ? false : undefined }), (view === "shop" ? (render(), (frame.scrollTop = 0)) : null);
    }
    if (t.closest("[data-clear-house]")) { haptic.select(); filter = { ...filter, house: null }; return render(); }
    const cat = t.closest<HTMLElement>("[data-cat]");
    if (cat) {
      haptic.select();
      const keep = frame.scrollTop;
      const stripX = page.querySelector<HTMLElement>(".od-chips .od-track")?.style.transform ?? "";
      filter = { ...filter, cat: (cat.dataset.cat || null) as Cat | null };
      render(false);
      frame.scrollTop = keep;
      const tr = page.querySelector<HTMLElement>(".od-chips .od-track");
      if (tr && stripX) tr.style.transform = stripX;
      upr(page.querySelector(".od-grid") as HTMLElement);
      return;
    }
    if (t.closest("[data-sort]")) {
      haptic.select();
      filter = { ...filter, sort: filter.sort === "rank" ? "low" : filter.sort === "low" ? "high" : "rank" };
      const keep = frame.scrollTop;
      render(false);
      frame.scrollTop = keep;
      upr(page.querySelector(".od-grid") as HTMLElement);
      return;
    }
    const q = t.closest<HTMLElement>("[data-qty]");
    if (q) {
      const [i, d] = q.dataset.qty!.split(":").map(Number);
      bag[i].qty += d;
      if (bag[i].qty <= 0) bag.splice(i, 1);
      saveBag(bag);
      haptic.select();
      paintCount();
      const keep = frame.scrollTop;
      render(false);
      frame.scrollTop = keep;
      return;
    }
    if (t.closest("[data-checkout]")) {
      haptic.select();
      const n = page.querySelector<HTMLElement>(".od-note");
      if (n) n.hidden = false;
    }
  };
  ground.addEventListener("click", onClick);
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && sheets.length) sheets[sheets.length - 1].close("key"); };
  window.addEventListener("keydown", onKey);
  const onResize = () => paintBar(false);
  window.addEventListener("resize", onResize);


  // ---------- motion 2, Updatr's: grow from the bottom, the edge squish, press and hold ----------
  let motion: "1" | "2" = "1";
  let quietUntil = 0;
  const GROW = { k: 240, c: 19, m: 0.6 };
  const grow = (() => {
    let items: { el: HTMLElement; p: number; v: number }[] = [];
    let raf = 0, last = 0;
    const target = (el: HTMLElement, f: DOMRect) => {
      const r = el.getBoundingClientRect();
      // whole once its top has come up a fifth of the screen
      return Math.max(0, Math.min(1, (f.bottom - r.top) / (f.height * 0.2)));
    };
    const write = (it: { el: HTMLElement; p: number }) => {
      const q = it.p;
      it.el.style.transformOrigin = "50% 100%";
      it.el.style.transform = `translateY(${18 * (1 - q)}px) scale(${0.94 + 0.06 * q})`;
      it.el.style.opacity = String(Math.min(1, 0.35 + 0.65 * Math.max(0, q)));
    };
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016;
      last = now;
      const f = frame.getBoundingClientRect();
      let moving = false;
      for (const it of items) {
        const t = target(it.el, f);
        if (it.p === 1 && t === 1 && it.v === 0) continue;
        const a = (-GROW.k * (it.p - t) - GROW.c * it.v) / GROW.m;
        it.v += a * dt;
        it.p += it.v * dt;
        if (Math.abs(it.p - t) < 0.001 && Math.abs(it.v) < 0.01) { it.p = t; it.v = 0; }
        else moving = true;
        write(it);
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const kick = () => { if (motion === "2" && !raf && items.length) raf = requestAnimationFrame(tick); };
    frame.addEventListener("scroll", kick, { passive: true });
    return {
      collect() {
        items = [];
        if (motion !== "2" || reduced()) return;
        const f = frame.getBoundingClientRect();
        for (const el of page.querySelectorAll<HTMLElement>(".grow")) {
          const p = target(el, f);
          const it = { el, p, v: 0 };
          items.push(it);
          if (p < 1) write(it);
        }
      },
      off() {
        cancelAnimationFrame(raf); raf = 0;
        for (const it of items) { it.el.style.transform = ""; it.el.style.opacity = ""; it.el.style.transformOrigin = ""; }
        items = [];
      },
    };
  })();

  // the rubber band at the very top and bottom: the native bounce keeps its momentum, the page squishes a touch
  let pinned: number | null = null, edge: "top" | "bottom" = "top", squish = 1, squishAnim: { stop(): void } | null = null;
  const paintSquish = () => {
    page.style.transformOrigin = edge === "top" ? "50% 0%" : "50% 100%";
    page.style.transform = squish === 1 ? "" : `scaleY(${squish})`;
  };
  const onSquishMove = (e: TouchEvent) => {
    if (motion !== "2" || e.touches.length !== 1 || held || sheets.length) return;
    const y = e.touches[0].clientY;
    const atTop = frame.scrollTop <= 0;
    const atBottom = frame.scrollTop >= frame.scrollHeight - frame.clientHeight - 1;
    if (atTop || atBottom) {
      if (pinned === null) { pinned = y; edge = atTop ? "top" : "bottom"; squishAnim?.stop(); }
      const d = y - pinned;
      const over = edge === "top" ? Math.max(0, d) : Math.max(0, -d);
      squish = 1 - (Math.min(over, 300) / 300) * 0.05;
      paintSquish();
    } else if (pinned !== null) { pinned = null; squish = 1; paintSquish(); }
  };
  const onSquishEnd = () => {
    pinned = null;
    if (squish === 1) return;
    squishAnim = animate(squish, 1, { type: "spring", stiffness: 210, damping: 26, onUpdate: (v) => { squish = v; paintSquish(); } });
  };
  frame.addEventListener("touchmove", onSquishMove, { passive: true });
  frame.addEventListener("touchend", onSquishEnd);
  frame.addEventListener("touchcancel", onSquishEnd);

  // press and hold a picture: after 260 ms it lifts to the middle at its own proportions, the page blurred behind;
  // slide up and let go to open it, let go anywhere else and it goes home
  const scrim = layer("od-scrim");
  scrim.innerHTML = `<p>Slide up to open</p>`;
  scrim.style.display = "none";
  let held: { art: HTMLElement; home: HTMLElement; id: string; base: DOMRect; dy: number; y0: number } | null = null;
  let holdT = 0, hx = 0, hy = 0, hp = -1;
  const centre = (home: DOMRect) => {
    const f = frame.getBoundingClientRect();
    const w = Math.min(f.width * 0.72, 420);
    const h = (w * 6) / 5;
    return new DOMRect(f.left + (f.width - w) / 2, f.top + (f.height - h) / 2 - 30, w, h);
  };
  const placeHeld = () => {
    if (!held) return;
    const g = scrim.getBoundingClientRect();
    held.art.style.transform = `translate(${held.base.left - g.left}px,${held.base.top - g.top + held.dy}px)`;
  };
  const onHoldDown = (e: PointerEvent) => {
    if (motion !== "2" || reduced() || sheets.length || e.button > 0) return;
    const box = (e.target as HTMLElement).closest<HTMLElement>(".od-card .od-artbox");
    const art = box?.querySelector<HTMLElement>(".od-art");
    if (!box || !art) return;
    hx = e.clientX; hy = e.clientY; hp = e.pointerId;
    clearTimeout(holdT);
    holdT = window.setTimeout(() => {
      const id = (box.closest("[data-product]") as HTMLElement).dataset.product!;
      const from = art.getBoundingClientRect();
      const to = centre(from);
      haptic.select();
      held = { art, home: box, id, base: to, dy: 0, y0: hy };
      scrim.style.display = "";
      animate(scrim, { opacity: [0, 1] }, { duration: 0.22 });
      flightLayer.appendChild(art);
      art.style.cssText = `position:absolute;left:0;top:0;width:${to.width}px;height:${to.height}px;transform-origin:0 0`;
      const g = flightLayer.getBoundingClientRect();
      animate(0, 1, {
        type: "spring", stiffness: 260, damping: 24,
        onUpdate: (t) => {
          if (!held) return;
          const x = from.left + (to.left - from.left) * t - g.left;
          const y = from.top + (to.top - from.top) * t - g.top + held.dy;
          const s = (from.width + (to.width - from.width) * t) / to.width;
          art.style.transform = `translate(${x}px,${y}px) scale(${s})`;
        },
      });
    }, 260);
  };
  const onHoldMove = (e: PointerEvent) => {
    if (e.pointerId !== hp) return;
    if (!held) { if (Math.hypot(e.clientX - hx, e.clientY - hy) > 10) clearTimeout(holdT); return; }
    const d = e.clientY - held.y0;
    held.dy = d < 0 ? d * 0.8 : d * 0.35;
    placeHeld();
  };
  const onHoldUp = (e: PointerEvent) => {
    if (e.pointerId !== hp) return;
    clearTimeout(holdT);
    hp = -1;
    if (!held) return;
    const h = held;
    held = null;
    quietUntil = performance.now() + 400;
    animate(scrim, { opacity: 0 }, { duration: 0.2, onComplete: () => (scrim.style.display = "none") });
    if (h.dy < -70 && e.type === "pointerup") {
      haptic.select();
      openProduct(h.id, h.art, h.home);
    } else {
      fly(h.art, h.art.getBoundingClientRect(), () => inner(h.home), FLY_CLOSE, () => h.home.appendChild(h.art), true);
    }
  };
  // while a picture is held up the page doesn't scroll
  const onHoldTouch = (e: TouchEvent) => { if (held && e.cancelable) e.preventDefault(); };
  ground.addEventListener("pointerdown", onHoldDown);
  window.addEventListener("pointermove", onHoldMove);
  window.addEventListener("pointerup", onHoldUp);
  window.addEventListener("pointercancel", onHoldUp);
  ground.addEventListener("touchmove", onHoldTouch, { passive: false });
  frame.addEventListener("scroll", () => { if (!held) clearTimeout(holdT); }, { passive: true });
  const onMenu = (e: Event) => { if ((e.target as HTMLElement).closest(".od-artbox")) e.preventDefault(); };
  ground.addEventListener("contextmenu", onMenu);

  // ---------- the tray's pictures: drag one out of the tray and it leaves the bag ----------
  let drag: { el: HTMLElement; gap: HTMLElement; id: number; x0: number; y0: number; home: DOMRect; up: boolean; dx: number; dy: number } | null = null;
  let press: { el: HTMLElement; id: number; x0: number; y0: number } | null = null;
  const onThumbDown = (e: PointerEvent) => {
    if (e.button > 0 || drag) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>(".od-thumb");
    if (el) press = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY };
  };
  const placeDrag = () => {
    if (!drag) return;
    const g = flightLayer.getBoundingClientRect();
    drag.el.style.transform = `translate(${drag.home.left + drag.dx - g.left}px,${drag.home.top + drag.dy - g.top}px) scale(1.18)`;
  };
  const onThumbMove = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) {
      drag.dx = e.clientX - drag.x0;
      drag.dy = e.clientY - drag.y0;
      const out = drag.home.top + drag.dy + drag.home.height / 2 < tray.getBoundingClientRect().top - 12;
      if (out !== drag.up) { drag.up = out; haptic.select(); drag.el.classList.toggle("out", out); }
      placeDrag();
      return;
    }
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x0, dy = e.clientY - press.y0;
    if (Math.hypot(dx, dy) < 6) return;
    const el = press.el;
    press = null;
    if (Math.abs(dy) <= Math.abs(dx) || dy > 0 || reduced()) return; // sideways is the strip's
    // lifted: the picture goes up into the flight layer, an empty place of its width keeps its neighbours still
    const home = el.getBoundingClientRect();
    const gap = document.createElement("span");
    gap.className = "od-thumb-gap";
    gap.style.width = `${home.width}px`;
    el.before(gap);
    flightLayer.appendChild(el);
    el.style.cssText = `position:absolute;left:0;top:0;width:${home.width}px;height:${home.height}px;transform-origin:50% 50%`;
    drag = { el, gap, id: e.pointerId, x0: e.clientX - dx, y0: e.clientY - dy, home, up: false, dx, dy };
    haptic.drag();
    placeDrag();
  };
  const onThumbUp = (e: PointerEvent) => {
    if (press && e.pointerId === press.id) press = null;
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    quietUntil = performance.now() + 400;
    const g = flightLayer.getBoundingClientRect();
    const x0 = d.home.left + d.dx - g.left, y0 = d.home.top + d.dy - g.top;
    if (d.up && e.type === "pointerup") {
      // out of the tray: one fewer in the bag; the picture goes, its place closes on a spring
      const line = bag.find((l) => lineKey(l) === d.el.dataset.line);
      if (line) { line.qty--; if (line.qty <= 0) bag.splice(bag.indexOf(line), 1); }
      saveBag(bag);
      haptic.delete();
      animate(0, 1, {
        type: "spring", stiffness: 260, damping: 26,
        onUpdate: (t) => {
          d.el.style.transform = `translate(${x0}px,${y0 - 28 * t}px) scale(${1.18 - 0.7 * t})`;
          d.el.style.opacity = String(1 - t);
        },
        onComplete: () => d.el.remove(),
      });
      const w = d.home.width + 6; // its width and the gap after it
      d.gap.style.marginRight = "-6px";
      animate(w, 0, { ...TILE, damping: 26, onUpdate: (v) => (d.gap.style.width = `${Math.max(0, v - 6)}px`, (d.gap.style.marginRight = `${Math.min(0, v - w)}px`)), onComplete: () => d.gap.remove() });
      // the line's other pictures keep their place; their keys follow the count
      trayTrack.querySelectorAll<HTMLElement>(`.od-thumb[data-line="${d.el.dataset.line}"]`).forEach((el, k) => (el.dataset.key = `${d.el.dataset.line}|${k}`));
      d.el.dataset.key = "";
      paintCount();
      if (view === "bag") { const keep = frame.scrollTop; render(false); frame.scrollTop = keep; }
      return;
    }
    // back to its place
    d.el.classList.remove("out");
    animate(0, 1, {
      ...BACK,
      onUpdate: (t) => {
        const r = d.gap.getBoundingClientRect();
        const x = x0 + (r.left - g.left - x0) * t, y = y0 + (r.top - g.top - y0) * t;
        d.el.style.transform = `translate(${x}px,${y}px) scale(${1.18 - 0.18 * t})`;
      },
      onComplete: () => { d.el.style.cssText = ""; d.gap.replaceWith(d.el); },
    });
  };
  trayRow.addEventListener("pointerdown", onThumbDown);
  window.addEventListener("pointermove", onThumbMove);
  window.addEventListener("pointerup", onThumbUp);
  window.addEventListener("pointercancel", onThumbUp);
  stops.push(strip(trayStrip));

  // ---------- the bench: 1 2 for motion (type is settled: Jost, Marcos, 21 Dec: "Option c ... Remove the others") ----------
  const BENCH_KEY = "olde-bench";
  if (opts.bench) {
    let saved: { motion?: "1" | "2" } = {};
    try { saved = JSON.parse(localStorage.getItem(BENCH_KEY) || "{}"); } catch { /* none kept */ }
    motion = saved.motion === "2" ? "2" : "1";
    const bench = document.createElement("div");
    bench.className = "od-bench";
    tray.appendChild(bench);
    const paintBench = () => {
      bench.innerHTML = `<div><span>Motion</span>${["1", "2"].map((m) => `<button type="button" data-motion="${m}" class="${motion === m ? "on" : ""}">${m}</button>`).join("")}</div>`;
    };
    paintBench();
    bench.addEventListener("click", (e) => {
      e.stopPropagation();
      const b = (e.target as HTMLElement).closest<HTMLElement>("button");
      if (!b?.dataset.motion) return;
      haptic.select();
      motion = b.dataset.motion as "1" | "2";
      grow.off();
      grow.collect();
      try { localStorage.setItem(BENCH_KEY, JSON.stringify({ motion })); } catch { /* the visit only */ }
      paintBench();
    });
  }

  render();
  paintCount();
  requestAnimationFrame(() => paintBar(false));
  if (document.fonts?.ready) document.fonts.ready.then(() => paintBar(false));

  return () => {
    stops.forEach((s) => s());
    mo.disconnect();
    ground.removeEventListener("click", onClick);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onHoldMove);
    window.removeEventListener("pointerup", onHoldUp);
    window.removeEventListener("pointercancel", onHoldUp);
    window.removeEventListener("pointermove", onThumbMove);
    window.removeEventListener("pointerup", onThumbUp);
    window.removeEventListener("pointercancel", onThumbUp);
    trayRO.disconnect();
    grow.off();
    layers.forEach((l) => l.remove());
    stopVvv();
  };
}
