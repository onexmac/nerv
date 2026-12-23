// Olde: old-money houses under one roof (Marcos, 21 Dec: "behave like a Nordstrom that gathers different brands under
// one roof"; "Old fashion luxury fashion app design. Editorial minimalist"), for Marcos and his wife. It sells nothing:
// a piece is saved here and bought at its house ("Is just to bookmark and then go to the respective sites to actually
// buy"). Plain DOM, so the portal and the Claude artifact run this same code. A vvt: the hero runs up under the island.
//
// Four places on the bar (the edit, the shop, the houses, saved). A piece opens as a sheet laid over the frame: its
// picture is the tile's own element, carried there on a spring and home again (one thing, one element). The sheet
// leaves by a right swipe, a pull down at its top, a push on past its end, its close key or Escape. The fabric is
// behind the (i), as Marcos asked: the research stays one tap away, not in the way.
//
// Round two (21 Dec): sharp and flat, the facts in hairline cells. Type and motion were tried on a bench and settled:
// Jost, and Olde's own motion, the lighter one (Marcos: "I see no difference in the motions ... use the most
// lightweight"; Updatr's grow, edge squish and press and hold left the tree).
import { animate } from "motion";
import { haptic } from "@/lib/histok/haptic";
import { mountVvv } from "@/components/vvv/plain";
import { COVER_PIECES } from "./covers";
import { GRADES, HOUSES, LOOKS, PRODUCTS, SEEN, SHELVES, house, priceOf, product, type Gender, type Look, type Product } from "./data";

type View = "edit" | "shop" | "houses" | "saved";
type Spring = { type: "spring"; stiffness: number; damping: number; mass?: number };

const ROW = 50; // the tray's row of saved pieces, open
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
  save: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2H12V14L8 10.6L4 14Z" ${IC}/></svg>`,
  saved: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2H12V14L8 10.6L4 14Z" ${IC} fill="currentColor"/></svg>`,
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const nn = (i: number) => `0—${i + 1}`;

/** A picture: the house's photograph over the grey placeholder (a light grey with a small Olde at its centre, Marcos,
 * 21 Dec), which shows only where a photograph is missing or fails. A square packshot is shown whole on white; a
 * portrait fills its box. The box keeps the place; the picture inside it is what gets carried. */
let PHOTOS = "/kit/olde/photos/";
// a photograph's address: a file beside the page, or one the artifact carries inline (it may hold only so many files)
let INLINE: Record<string, string> = {};
const src = (name: string) => INLINE[name] ?? PHOTOS + name;
const PH = `<span class="od-ph">Olde</span>`;
const picture = (file: string, r = 1.33, id = "") =>
  `<div class="od-art${file && r < 1.15 ? " od-art-whole" : ""}"${id ? ` data-art="${id}"` : ""}>${PH}${file ? `<img src="${src(file)}" alt="" loading="lazy" decoding="async" draggable="false">` : ""}</div>`;
const art = (p: Product, cls = "") => `<div class="od-artbox ${cls}">${picture(p.photo, p.r, p.id)}</div>`;

const card = (p: Product) => `
  <button class="od-card up" type="button" data-product="${p.id}">
    ${art(p)}
    <span class="od-card-house">${esc(house(p.h).name)}</span>
    <span class="od-card-name">${esc(p.name)}</span>
    <span class="od-card-price">${priceOf(p)}</span>
  </button>`;

/** Who a look is from: its house, or several when the research built it across houses. */
const lookBy = (l: Look) => (l.h ? house(l.h).name : "Several houses");
/** A look's picture: the house's own photograph of it where there is one, else its pieces side by side. */
const lookPic = (l: Look) =>
  l.photo
    ? `<div class="od-lay">${picture(l.photo, l.r)}</div>`
    : `<div class="od-lay"><div class="od-art od-mosaic">${l.pieces
        .slice(0, 4)
        .map((id) => { const p = product(id); return `<img src="${src(p.photo)}" alt="" loading="lazy" decoding="async" draggable="false"${p.r < 1.15 ? ' class="whole"' : ""}>`; })
        .join("")}</div></div>`;

const WORD = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
  "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two", "twenty-three",
  "twenty-four", "twenty-five", "twenty-six", "twenty-seven", "twenty-eight", "twenty-nine", "thirty"];
const word = (n: number) => WORD[n] ?? String(n);
const Word = (n: number) => word(n)[0].toUpperCase() + word(n).slice(1);
const seen = new Date(SEEN + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// ---------- what's kept on this device: the saved pieces (Marcos's and his wife's, one list), and who it's for ----------
const SAVE_KEY = "olde-saved";
const FOR_KEY = "olde-for";
const COVER_KEY = "olde-cover";
type Cover = { kind: "look"; look: Look } | { kind: "piece"; piece: Product };
const coverKey = (c: Cover) => (c.kind === "look" ? `look:${c.look.id}` : `piece:${c.piece.id}`);
// one cover per person, drawn when Olde opens; never the one it opened on last time
function drawCovers(): Record<Gender, Cover | undefined> {
  let last: string[] = [];
  try { const v = JSON.parse(localStorage.getItem(COVER_KEY) || "[]"); if (Array.isArray(v)) last = v; } catch { /* first visit */ }
  const pool = (g: Gender): Cover[] => [
    ...LOOKS.filter((l) => l.g === g && l.photo).map((look) => ({ kind: "look" as const, look })),
    ...COVER_PIECES.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p && p.g === g).map((piece) => ({ kind: "piece" as const, piece })),
  ];
  const draw = (g: Gender) => {
    const all = pool(g);
    const fresh = all.filter((c) => !last.includes(coverKey(c)));
    const from = fresh.length ? fresh : all;
    return from[Math.floor(Math.random() * from.length)];
  };
  const covers = { m: draw("m"), w: draw("w") };
  keep(COVER_KEY, [covers.m, covers.w].filter(Boolean).map((c) => coverKey(c!)));
  return covers;
}
const loadSaved = (): string[] => {
  try { const v = JSON.parse(localStorage.getItem(SAVE_KEY) || "[]"); return Array.isArray(v) ? v.filter((id) => PRODUCTS.some((p) => p.id === id)) : []; } catch { return []; }
};
const keep = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: it lasts the visit */ } };
const loadFor = (): Gender => { try { return JSON.parse(localStorage.getItem(FOR_KEY) || '"m"') === "w" ? "w" : "m"; } catch { return "m"; } };

export interface Options {
  version?: string;
  /** where the photographs are served: the portal's public folder, or the artifact's own files */
  photos?: string;
  /** photographs the page carries itself, by file name, as data: addresses (the artifact) */
  inline?: Record<string, string>;
}

export function mountOlde(host: HTMLElement, opts: Options = {}): () => void {
  const { frame, stop: stopVvv } = mountVvv(host, { fit: "tall", radius: 28, gutter: 6, className: "od-frame" });
  const ground = frame.parentElement as HTMLElement;
  const page = document.createElement("main");
  page.className = "od";
  frame.appendChild(page);

  if (opts.photos) PHOTOS = opts.photos;
  if (opts.inline) INLINE = opts.inline;
  let view: View = "edit";
  let filter: { shelf: string | null; house: string | null; sort: "mix" | "house" | "low" | "high" } = { shelf: null, house: null, sort: "mix" };
  let saved = loadSaved();
  let gender = loadFor();
  const covers = drawCovers();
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
  // what the bar needs beside it: the saved pieces (drag one out to let it go), and the row folds away when there are
  // none; search can come here too. Who it's for (Men | Women) sits on the pages, above what it sorts.
  const barWrap = layer("od-barwrap");
  barWrap.innerHTML = `<div class="od-tray">
  <div class="od-tray-row"><div class="od-strip" data-strip><div class="od-track"></div></div></div>
  <nav class="od-bar" aria-label="Olde">
    <span class="od-bar-lit" aria-hidden="true"></span>
    <button type="button" data-tab="edit">Explore</button>
    <button type="button" data-tab="shop">Shop</button>
    <button type="button" data-tab="houses">Houses</button>
    <button type="button" data-tab="saved">Saved<span class="od-count" hidden></span></button>
  </nav>
</div>`;
  const tray = barWrap.firstElementChild as HTMLElement;
  const trayRow = tray.querySelector(".od-tray-row") as HTMLElement;
  const trayStrip = trayRow.firstElementChild as HTMLElement;
  const trayTrack = trayStrip.firstElementChild as HTMLElement;
  const bar = tray.querySelector(".od-bar") as HTMLElement;
  // the page keeps clear of the tray, however tall it is
  const trayRO = new ResizeObserver(() => ground.style.setProperty("--tray", `${tray.offsetHeight}px`));
  trayRO.observe(tray);
  const lit = bar.querySelector(".od-bar-lit") as HTMLElement;
  const flightLayer = layer("od-flight");

  const count = () => saved.length;
  const paintCount = (pop = false) => {
    const el = bar.querySelector(".od-count") as HTMLElement;
    const n = count();
    el.hidden = n === 0;
    el.textContent = String(n);
    if (pop && n && !reduced()) animate(el, { scale: [1.5, 1] }, TILE);
    paintTray(pop);
  };

  // ---------- the tray's row: one small picture per saved piece; it opens and folds on a spring ----------
  let rowAnim: { stop(): void } | null = null, trayReady = false;
  const foldRow = (open: boolean, now = false) => {
    const to = open ? ROW : 0;
    if (trayRow.offsetHeight === to && !rowAnim) return;
    rowAnim?.stop();
    if (now || reduced()) { trayRow.style.height = `${to}px`; rowAnim = null; return; }
    rowAnim = animate(trayRow, { height: [trayRow.offsetHeight, to] }, { ...TILE, onComplete: () => (rowAnim = null) });
  };
  function paintTray(grown = false) {
    const have = new Map([...trayTrack.querySelectorAll<HTMLElement>(".od-thumb")].map((el) => [el.dataset.key!, el]));
    let prev: Element | null = null;
    for (const id of saved) {
      let el = have.get(id);
      if (el) have.delete(id);
      else {
        const p = product(id);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "od-thumb";
        b.dataset.key = id;
        b.dataset.product = id;
        b.setAttribute("aria-label", `${p.name}, ${house(p.h).name}`);
        b.innerHTML = art(p);
        el = b;
        if (grown && !reduced()) animate(b, { scale: [0.4, 1], opacity: [0, 1] }, TILE);
      }
      if (prev ? prev.nextElementSibling !== el : trayTrack.firstElementChild !== el) prev ? prev.after(el) : trayTrack.prepend(el);
      prev = el;
    }
    have.forEach((el) => el.remove());
    foldRow(saved.length > 0, !trayReady);
    trayReady = true;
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

  // ---------- views: every one shows what's for the person chosen in the tray ----------
  const mine = () => PRODUCTS.filter((p) => p.g === gender);
  const myHouses = () => HOUSES.filter((h) => mine().some((p) => p.h === h.id));
  const houseRank = (id: string) => HOUSES.findIndex((h) => h.id === id);
  const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

  // who it's for: on each page that sorts by it, at the right, above what it sorts
  const forRow = () => `<div class="od-for-row"><div class="od-for" role="group" aria-label="For">${(["m", "w"] as const)
    .map((g) => `<button type="button" data-for="${g}" class="${g === gender ? "on" : ""}" aria-pressed="${g === gender}">${g === "m" ? "Men" : "Women"}</button>`)
    .join("")}</div></div>`;

  // the houses shuffled (Marcos, 22 Dec: "shuffle the brands so we don't see all one then the next"): drawn anew each
  // time Olde opens, then held, so a re-render doesn't deal the page again
  let seed = (Math.random() * 2 ** 32) >>> 0;
  const rand = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const shuffled = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dealt = new Map<string, number>(); // each piece's place in the shop's shuffle
  {
    // never two from one house side by side while another house has pieces left; a house with more pieces comes up
    // more often, so the big ones spread through the whole list rather than piling up at its end
    const queues = new Map<string, Product[]>();
    for (const p of shuffled(PRODUCTS)) queues.set(`${p.g}${p.h}`, [...(queues.get(`${p.g}${p.h}`) ?? []), p]);
    for (const g of ["m", "w"]) {
      const qs = [...queues].filter(([k]) => k[0] === g).map(([, q]) => q);
      let last: Product[] | null = null, n = 0;
      for (;;) {
        const open = qs.filter((q) => q.length && (q !== last || qs.every((o) => o === q || !o.length)));
        if (!open.length) break;
        let r = rand() * open.reduce((t, q) => t + q.length, 0);
        const q = open.find((o) => (r -= o.length) < 0) ?? open[open.length - 1];
        dealt.set(q.shift()!.id, n++);
        last = q;
      }
    }
  }

  const pickedFor = new Map<Gender, Product[]>();
  const PICKED = 24; // two or three to a row, so the grid ends square
  function editView() {
    const cover = covers[gender];
    const hs = myHouses();
    // the front of the shop: a piece from each house in turn, the houses and their pieces shuffled, each piece once (the
    // cover's piece not again), until PICKED are out; dealt once a visit for each person, so the page holds still
    let picked = pickedFor.get(gender);
    if (!picked) {
      const queues = shuffled(hs).map((h) => shuffled(mine().filter((p) => p.h === h.id && !(cover?.kind === "piece" && cover.piece.id === p.id))));
      picked = [];
      for (let i = 0; picked.length < PICKED && queues.some((q) => q.length > i); i++)
        for (const q of queues) if (q[i] && picked.length < PICKED) picked.push(q[i]);
      pickedFor.set(gender, picked);
    }
    return `
      <section class="od-hero">
        ${cover ? `<div class="od-hero-art">${cover.kind === "look" ? lookPic(cover.look) : `<div class="od-lay od-cover">${picture(cover.piece.photo, cover.piece.r, cover.piece.id)}</div>`}</div>` : ""}
        <h1 class="od-mark up">Olde</h1>
        <p class="od-hero-line up">Winter 26 · ${Word(hs.length)} houses, one roof</p>
        ${cover?.kind === "look" ? `<button class="od-tag up" type="button" data-look="${cover.look.id}"><span>${esc(lookBy(cover.look))}</span><b>${esc(cover.look.title)}</b></button>` : ""}
        ${cover?.kind === "piece" ? `<button class="od-tag up" type="button" data-product="${cover.piece.id}"><span>${esc(house(cover.piece.h).name)}</span><b>${esc(cover.piece.name)}</b></button>` : ""}
      </section>
      ${forRow()}
      <section class="od-sec">
        <header class="od-head up"><h2>Picked</h2><button type="button" class="od-link" data-tab="shop">Shop all ${ICON.arrow}</button></header>
        <div class="od-grid">${picked.map(card).join("")}</div>
      </section>
      <section class="od-sec">
        <header class="od-head up"><h2>The houses</h2><button type="button" class="od-link" data-tab="houses">All ${word(hs.length)} ${ICON.arrow}</button></header>
        <ol class="od-index">${hs.slice(0, 5)
          .map((h, i) => `<li class="up"><button type="button" data-house="${h.id}"><span class="od-n">${nn(i)}</span><span class="od-index-name">${esc(h.name)}</span><span class="od-index-meta">${esc(h.place)}</span></button></li>`)
          .join("")}</ol>
      </section>
      ${foot()}`;
  }

  function shopView() {
    const all = mine();
    let list = all.filter((p) => (!filter.shelf || p.shelf === filter.shelf) && (!filter.house || p.h === filter.house));
    // by price in pounds, roughly converted where a house priced in dollars or euros; pieces without a price go last
    const cmp = (x: number | null, y: number | null, dir: 1 | -1) => (x === y ? 0 : x === null ? 1 : y === null ? -1 : (x - y) * dir);
    if (filter.sort === "mix") list = [...list].sort((a, b) => (dealt.get(a.id) ?? 0) - (dealt.get(b.id) ?? 0));
    if (filter.sort === "house") list = [...list].sort((a, b) => houseRank(a.h) - houseRank(b.h));
    if (filter.sort === "low") list = [...list].sort((a, b) => cmp(a.gbp, b.gbp, 1));
    if (filter.sort === "high") list = [...list].sort((a, b) => cmp(a.gbp, b.gbp, -1));
    const h = filter.house ? house(filter.house) : null;
    const shelves = SHELVES.filter((sh) => all.some((p) => p.shelf === sh && (!filter.house || p.h === filter.house)));
    const sortLabel = { mix: "Shuffled", house: "By house", low: "Price, low first", high: "Price, high first" }[filter.sort];
    return `
      <header class="od-title up"><h1>${h ? esc(h.name) : "Shop"}</h1><p>${h ? esc(h.line) : `Every piece, from every house, for ${gender === "m" ? "him" : "her"}.`}</p></header>
      ${forRow()}
      <div class="od-chips">
        ${h ? `<button type="button" class="od-chip on" data-clear-house>${esc(h.name)} ${ICON.close}</button>` : ""}
        <button type="button" class="od-chip${filter.shelf ? "" : " on"}" data-shelf="">All</button>
        ${shelves.map((c) => `<button type="button" class="od-chip${filter.shelf === c ? " on" : ""}" data-shelf="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>
      <div class="od-bar2 up"><span>${pieces(list.length)}</span><button type="button" data-sort>${sortLabel}</button></div>
      <div class="od-grid">${list.length ? list.map(card).join("") : `<p class="od-empty">Nothing here yet. <button type="button" data-shelf="">See everything</button></p>`}</div>
      ${foot()}`;
  }

  function housesView() {
    const hs = myHouses();
    return `
      <header class="od-title up"><h1>Houses</h1><p>${Word(hs.length)} makers, ranked by how well they build. The grade is ours.</p></header>
      ${forRow()}
      <ol class="od-index od-index-all">${hs.map((h, i) => {
        const n = mine().filter((p) => p.h === h.id).length;
        return `<li class="up"><button type="button" data-house="${h.id}">
          <span class="od-n">${nn(i)}</span>
          <span class="od-index-name">${esc(h.name)}</span>
          <span class="od-index-line">${esc(h.line)}</span>
          <span class="od-index-meta">${esc(h.place)}${h.grade ? ` · Grade ${h.grade}` : ""} · ${pieces(n)}</span>
        </button></li>`;
      }).join("")}</ol>
      ${foot()}`;
  }

  function savedView() {
    if (!saved.length)
      return `
        <header class="od-title up"><h1>Saved</h1><p>Nothing saved yet.</p></header>
        <div class="od-empty-bag up"><p>Save a piece and it waits here, and in the tray. Buy it at its house when you're ready.</p><button type="button" class="od-btn" data-tab="edit">See the edit</button></div>
        ${foot()}`;
    const ps = saved.map(product);
    const nh = new Set(ps.map((p) => p.h)).size;
    return `
      <header class="od-title up"><h1>Saved</h1><p>${pieces(ps.length)} from ${nh} ${nh === 1 ? "house" : "houses"}. Each one is bought at its house.</p></header>
      <ul class="od-lines">${ps
        .map((p) => `<li class="up"><button type="button" class="od-line-art" data-product="${p.id}" aria-label="${esc(p.name)}">${art(p)}</button>
            <div class="od-line-text"><span class="od-card-house">${esc(house(p.h).name)}</span><span class="od-card-name">${esc(p.name)}</span><span class="od-line-size">${esc(p.colour || p.kind)}</span>
              <div class="od-line-acts"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Visit ${esc(house(p.h).name)} ${ICON.arrow}</a><button type="button" data-unsave="${p.id}">Remove</button></div></div>
            <span class="od-line-price">${priceOf(p)}</span></li>`)
        .join("")}</ul>
      ${foot()}`;
  }

  const foot = () => `<footer class="od-foot up"><span class="od-foot-mark">Olde</span><span>Fewer, better things.</span><span class="od-small">Olde sells nothing: every piece is bought at its house. Prices and fabrics as the houses listed them, ${seen}.</span>${opts.version ? `<button type="button" class="od-version" data-log>Olde ${esc(opts.version)}</button>` : ""}</footer>`;

  // ---------- render, with the page building itself as it comes (upr) ----------
  function render(animateIn = true) {
    page.innerHTML = { edit: editView, shop: shopView, houses: housesView, saved: savedView }[view]();
    page.dataset.view = view;
    page.querySelectorAll<HTMLElement>("[data-strip]").forEach((s) => stops.push(strip(s)));
    if (animateIn) upr(page);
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

  // where a picture sits inside its box (ART_INSET of each side; none now that pictures fill their boxes). A flight
  // aims there, not at the box, or it lands the wrong size and snaps when it's put back (Marcos, 21 Dec: "a weird
  // janked snap" on the photo, when the drawings sat 8% in)
  const ART_INSET = 0;
  const inner = (box: HTMLElement) => {
    const r = box.getBoundingClientRect(), k = ART_INSET;
    return new DOMRect(r.left + r.width * k, r.top + r.height * k, r.width * (1 - 2 * k), r.height * (1 - 2 * k));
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
    el.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${t0.height}px;transform-origin:0 0`;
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
    const h = house(p.h);
    const near = PRODUCTS.filter((q) => q.id !== p.id && q.g === p.g && LOOKS.some((l) => l.pieces.includes(p.id) && l.pieces.includes(q.id)))
      .concat(PRODUCTS.filter((q) => q.id !== p.id && q.g === p.g && q.h === p.h && q.shelf !== p.shelf))
      .filter((q, i, a) => a.indexOf(q) === i)
      .slice(0, 8);
    const own = from && (held || from.closest(".od-artbox, .od-cover")) ? from : undefined;
    const isSaved = () => saved.includes(p.id);
    const saveKey = () => `${isSaved() ? ICON.saved : ICON.save}<span>${isSaved() ? "Saved" : "Save"}</span>`;
    const html = `
      <div class="od-p-hero"><div class="od-artbox od-p-slot">${own ? "" : picture(p.photo, p.r, p.id)}</div></div>
      <div class="od-cells">
        <div class="od-row"><div class="od-cell"><button type="button" class="od-p-house" data-house="${h.id}">${esc(h.name)}</button><h1 class="od-p-name">${esc(p.name)}</h1></div><div class="od-cell od-cell-price">${priceOf(p)}${p.list ? `<s>${priceOf({ ...p, price: p.list })}</s>` : ""}</div></div>
        <div class="od-row od-row-colour"><div class="od-cell od-label">${p.colour ? "Colour" : "Kind"}</div><div class="od-cell od-swatch">${esc(p.colour || p.kind)}</div><button type="button" class="od-info" aria-expanded="false" aria-label="Fabric and more">${ICON.info}</button></div>
        <div class="od-fabric" hidden><div class="od-fabric-in">
          <dl>
            <div><dt>Fabric</dt><dd>${esc(p.fabric || "Not given by the house")}</dd></div>
            ${p.about ? `<div><dt>The piece</dt><dd>${esc(p.about)}</dd></div>` : ""}
            ${h.grade ? `<div><dt>Grade</dt><dd>${h.grade} · ${esc(GRADES[h.grade])}</dd></div>` : ""}
          </dl>
          <p class="od-small">${p.exact ? "Photograph from the house's page." : "The photograph shows the same family; the exact piece or colour may differ."} Price and fabric as listed, ${seen}; the house's page has the latest.</p>
        </div></div>
      </div>
      ${near.length ? `<section class="od-p-near"><header class="od-head"><h2>Wear it with</h2></header><div class="od-strip" data-strip><div class="od-track">${near
        .map((q) => `<button type="button" class="od-mini" data-product="${q.id}">${art(q)}<span class="od-card-house">${esc(house(q.h).name)}</span><span class="od-card-name">${esc(q.name)}</span><span class="od-card-price">${priceOf(q)}</span></button>`)
        .join("")}</div></div></section>` : ""}
      <div class="od-p-foot od-p-foot2"><button type="button" class="od-save" aria-pressed="${isSaved()}">${saveKey()}</button><a class="od-btn od-visit" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer"><span>View at ${esc(h.name)}</span>${ICON.arrow}</a></div>`;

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
        const save = s.el.querySelector(".od-save") as HTMLElement;
        save.addEventListener("click", () => {
          saved = isSaved() ? saved.filter((x) => x !== p.id) : [...saved, p.id];
          keep(SAVE_KEY, saved);
          isSaved() ? haptic.complete() : haptic.select();
          save.innerHTML = saveKey();
          save.setAttribute("aria-pressed", String(isSaved()));
          if (!reduced()) animate(save.firstElementChild as Element, { scale: [0.6, 1] }, TILE);
          paintCount(true);
          if (view === "saved") render(false);
        });
      },
    });
  }

  // ---------- the changes: the version in the foot opens them, newest first (docs/changelog.md) ----------
  type Entry = { v: string; date: string; out: string; ins: string[] };
  const parseLog = (text: string): Entry[] =>
    text.split(/^## /m).slice(1).flatMap((part) => {
      const head = /^(\d+\.\d+\.\d+) · (\S+)/.exec(part);
      if (!head) return [];
      const out = /\*\*Claude:\*\*\s*(.+)/.exec(part)?.[1] ?? "";
      const ins = [...part.matchAll(/^(?:Asked by Marcos[^:]*:|- \*\*Bug fix\.\*\* Marcos[^:]*:)\s*(.+)$/gm)].map((m) => m[1]);
      return [{ v: head[1], date: head[2], out, ins }];
    });
  async function openLog() {
    const own = (window as unknown as { OLDE_CHANGELOG?: string }).OLDE_CHANGELOG;
    const text = own ?? (await fetch("/kit/olde/changelog").then((r) => r.text()).catch(() => ""));
    const entries = parseLog(text);
    const day = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const html = `
      <header class="od-title od-log-title"><h1>Changes</h1><p>Olde ${esc(opts.version ?? "")}. Tap a line for what Marcos asked.</p></header>
      <ol class="od-log">${entries
        .map((e, i) => `<li><button type="button" class="od-log-entry" aria-expanded="false">
          <span class="od-log-v">${e.v}${i === 0 ? ` · ${day(e.date)}` : ""}</span>
          ${e.ins.length ? `<span class="od-log-in" hidden>${e.ins.map(esc).join("<br>")}</span>` : ""}
          <span class="od-log-out">${esc(e.out)}</span>
        </button></li>`)
        .join("")}</ol>`;
    openSheet(html, {
      onOpen: (s) => {
        s.el.querySelectorAll<HTMLElement>(".od-log-entry").forEach((b) =>
          b.addEventListener("click", () => {
            const inn = b.querySelector<HTMLElement>(".od-log-in");
            if (!inn) return;
            const open = b.getAttribute("aria-expanded") !== "true";
            b.setAttribute("aria-expanded", String(open));
            haptic.select();
            inn.hidden = !open;
            if (open && !reduced()) animate(inn, { opacity: [0, 1] }, { duration: 0.25 });
          }),
        );
      },
    });
  }

  // ---------- a look ----------
  function openLook(id: string) {
    const l = LOOKS.find((x) => x.id === id)!;
    const ps = l.pieces.map(product);
    const all = () => ps.every((p) => saved.includes(p.id));
    const saveKey = () => `<span>${all() ? "The look is saved" : "Save the look"}</span>${all() ? ICON.saved : ICON.save}`;
    const html = `
      <div class="od-l-hero">${lookPic(l)}</div>
      <div class="od-cells"><div class="od-row"><div class="od-cell"><p class="od-p-house">${esc(lookBy(l))} · ${esc(l.occasion)}</p><h1 class="od-p-name">${esc(l.title)}</h1><p class="od-l-line">${esc(l.line)}</p></div><div class="od-cell od-cell-price">${pieces(ps.length)}</div></div></div>
      <header class="od-head od-l-head"><h2>The pieces</h2><span>Bought at each house</span></header>
      <ul class="od-lines od-l-lines">${ps
        .map((p) => `<li><button type="button" class="od-line-art" data-product="${p.id}" aria-label="${esc(p.name)}">${art(p)}</button>
          <button type="button" class="od-line-text" data-product="${p.id}"><span class="od-card-house">${esc(house(p.h).name)}</span><span class="od-card-name">${esc(p.name)}</span><span class="od-line-size">${esc(p.colour || p.kind)}</span></button>
          <span class="od-line-price">${priceOf(p)}</span></li>`)
        .join("")}</ul>
      <div class="od-p-foot"><button type="button" class="od-btn od-save-look">${saveKey()}</button></div>`;
    openSheet(html, {
      onOpen: (s) => {
        const b = s.el.querySelector(".od-save-look") as HTMLElement;
        b.addEventListener("click", () => {
          const ids = ps.map((p) => p.id);
          saved = all() ? saved.filter((x) => !ids.includes(x)) : [...saved, ...ids.filter((x) => !saved.includes(x))];
          keep(SAVE_KEY, saved);
          all() ? haptic.complete() : haptic.select();
          b.innerHTML = saveKey();
          paintCount(true);
          if (view === "saved") render(false);
        });
      },
    });
  }

  // ---------- taps: one listener, on the native click ----------
  const onClick = (e: MouseEvent) => {
    // the click that ends a drag in the tray acts on nothing
    if (performance.now() < quietUntil) { e.preventDefault(); e.stopPropagation(); return; }
    const t = e.target as HTMLElement;
    const inSheet = t.closest(".od-sheet");
    const pr = t.closest<HTMLElement>("[data-product]");
    if (pr) {
      const pic = pr.querySelector<HTMLElement>(".od-art") ?? pr.parentElement?.querySelector<HTMLElement>(`.od-line-art .od-art[data-art="${pr.dataset.product}"], .od-cover .od-art[data-art="${pr.dataset.product}"]`) ?? undefined;
      openProduct(pr.dataset.product!, pic);
      return;
    }
    if (t.closest("[data-log]")) { haptic.select(); void openLog(); return; }
    const lk = t.closest<HTMLElement>("[data-look]");
    if (lk) return openLook(lk.dataset.look!);
    const tab = t.closest<HTMLElement>("[data-tab]");
    if (tab && !inSheet) { haptic.select(); return go(tab.dataset.tab as View); }
    const hs = t.closest<HTMLElement>("[data-house]");
    if (hs) {
      haptic.select();
      if (inSheet) [...sheets].reverse().forEach((s) => s.close("down"));
      filter = { ...filter, house: hs.dataset.house!, shelf: null };
      return go("shop", { keepScroll: view === "shop" ? false : undefined }), (view === "shop" ? (render(), (frame.scrollTop = 0)) : null);
    }
    if (t.closest("[data-clear-house]")) { haptic.select(); filter = { ...filter, house: null }; return render(); }
    const fr = t.closest<HTMLElement>("[data-for]");
    if (fr) {
      if (fr.dataset.for === gender) return;
      haptic.select();
      gender = fr.dataset.for as Gender;
      keep(FOR_KEY, gender);
      filter = { shelf: null, house: null, sort: filter.sort };
      // the page redraws for the other person; the switch stays where the finger is
      const top = frame.scrollTop;
      render(false);
      frame.scrollTop = top;
      return;
    }
    const un = t.closest<HTMLElement>("[data-unsave]");
    if (un) {
      haptic.select();
      saved = saved.filter((x) => x !== un.dataset.unsave);
      keep(SAVE_KEY, saved);
      paintCount();
      const top = frame.scrollTop;
      render(false);
      frame.scrollTop = top;
      return;
    }
    const cat = t.closest<HTMLElement>("[data-shelf]");
    if (cat) {
      haptic.select();
      const keep = frame.scrollTop;
      filter = { ...filter, shelf: cat.dataset.shelf || null };
      render(false);
      frame.scrollTop = keep;
      upr(page.querySelector(".od-grid") as HTMLElement);
      return;
    }
    if (t.closest("[data-sort]")) {
      haptic.select();
      filter = { ...filter, sort: filter.sort === "mix" ? "house" : filter.sort === "house" ? "low" : filter.sort === "low" ? "high" : "mix" };
      const keep = frame.scrollTop;
      render(false);
      frame.scrollTop = keep;
      upr(page.querySelector(".od-grid") as HTMLElement);
      return;
    }
  };
  ground.addEventListener("click", onClick);
  const onImgError = (e: Event) => { if (e.target instanceof HTMLImageElement && e.target.closest(".od-art")) e.target.remove(); };
  ground.addEventListener("error", onImgError, true);
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && sheets.length) sheets[sheets.length - 1].close("key"); };
  window.addEventListener("keydown", onKey);
  const onResize = () => paintBar(false);
  window.addEventListener("resize", onResize);


  // the click that ends a drag in the tray acts on nothing
  let quietUntil = 0;

  // ---------- the tray's pictures: drag one out of the tray and it's no longer saved ----------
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
      // out of the tray: no longer saved; the picture goes, its place closes on a spring
      saved = saved.filter((x) => x !== d.el.dataset.key);
      keep(SAVE_KEY, saved);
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
      d.el.dataset.key = "";
      paintCount();
      if (view === "saved") { const top = frame.scrollTop; render(false); frame.scrollTop = top; }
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
    window.removeEventListener("pointermove", onThumbMove);
    window.removeEventListener("pointerup", onThumbUp);
    window.removeEventListener("pointercancel", onThumbUp);
    trayRO.disconnect();
    layers.forEach((l) => l.remove());
    stopVvv();
  };
}
