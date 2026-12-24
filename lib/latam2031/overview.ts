import type { Lang } from "../hunny/book";
import { Spring, SPRINGS } from "../hunny/spring";
import { haptic } from "../histok/haptic";
import { YEARS, perDollar, type Year } from "./figures";
import { SOURCES, WORDS } from "./words";

/**
 * What lies under the book on LATAM 2031's page: the figures, a year at a time, every one of them moved by the same
 * spring (`at`, the year as a number between the first and the last); what happens, each line opening its letter; and
 * where the real figures are from. Plain DOM, as the reader it sits in is (lib/hunny/reader.ts, `solo`).
 */
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", html = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};
const NS = "http://www.w3.org/2000/svg";
const svg = (tag: string, at: Record<string, string | number>, into?: Element) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v));
  into?.appendChild(e);
  return e;
};
const LAST = YEARS.length - 1;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** A figure between two years. */
const mix = (at: number, of: (d: Year) => number) => {
  const i = clamp(Math.floor(at), 0, LAST - 1);
  return of(YEARS[i]) + (of(YEARS[i + 1]) - of(YEARS[i])) * (at - i);
};
// the year in view, kept when the page changes language
let now = 0;

export function overview({ lang, open }: { lang: Lang; open: (u: string) => void }): HTMLElement {
  const w = WORDS[lang];
  const num = (x: number, d = 0) => {
    const s = Math.abs(x).toFixed(d);
    return lang === "es" ? s.replace(".", ",") : s;
  };
  const page = el("div", "lt");
  const draws: ((at: number) => void)[] = [];
  const sets: ((d: Year) => void)[] = [];

  const intro = el("div", "lt-in");
  w.what.forEach((x) => intro.appendChild(el("p", "", x)));
  page.appendChild(intro);

  // ---------- a year in figures ----------
  const figs = el("section", "lt-figs");
  figs.appendChild(el("h2", "", w.head.over));
  // the years stay in reach over the figures, so any of them can be watched while the year changes
  const bar = el("div", "lt-years");
  bar.setAttribute("role", "group");
  const mark = el("i", "lt-mark");
  bar.appendChild(mark);
  const keys = YEARS.map((d, i) => {
    const k = el("button", "", String(d.y));
    k.type = "button";
    k.onclick = () => {
      if (now === i) return;
      haptic.select();
      go(i);
    };
    bar.appendChild(k);
    return k;
  });
  figs.appendChild(bar);
  draws.push((at) => (mark.style.transform = `translateX(${at * 100}%)`));

  const said = el("p", "lt-said");
  figs.appendChild(said);
  sets.push((d) => (said.innerHTML = `<b data-real="${d.real ? 1 : 0}">${d.y === 2026 ? w.part : d.real ? w.real : w.story}</b> ${w.said[d.y]}`));

  /** A figure: its name, its number, the drawing, and a line about it. */
  const fig = (name: string, about: string) => {
    const f = el("div", "lt-fig");
    const big = el("div", "lt-n");
    f.append(el("h3", "", name), big);
    figs.appendChild(f);
    return { f, big, end: () => f.appendChild(el("p", "lt-about", about)) };
  };

  // the bill: a square a thousand million dollars
  {
    const { f, big, end } = fig(w.bill, w.billIs);
    const COLS = 24;
    const S = 10;
    const G = 4.3;
    const most = Math.max(...YEARS.map((d) => Math.max(d.bill, d.meant ?? 0)));
    const rows = Math.ceil(most / COLS);
    const s = svg("svg", { viewBox: `0 0 ${COLS * (S + G) - G} ${rows * (S + G) - G}`, class: "lt-sq", "aria-hidden": "true" }, f);
    const sq = Array.from({ length: most }, (_, i) => {
      const x = (i % COLS) * (S + G);
      const y = Math.floor(i / COLS) * (S + G);
      return { x, y, hollow: svg("rect", { x: x + 0.5, y: y + 0.5, width: S - 1, height: S - 1, class: "o" }, s), full: svg("rect", { width: S, height: S, class: "f" }, s) };
    });
    draws.push((at) => {
      const n = mix(at, (d) => d.bill);
      const m = mix(at, (d) => d.meant ?? d.bill);
      sq.forEach((q, i) => {
        const k = clamp(n - i);
        q.full.setAttribute("transform", `translate(${q.x + (S * (1 - k)) / 2} ${q.y + (S * (1 - k)) / 2}) scale(${k})`);
        (q.hollow as SVGElement).style.opacity = String(m - n > 0.5 ? clamp(m - i) : 0);
      });
      big.textContent = w.money(num(n, n < 10 ? 1 : 0));
    });
    const key = el("p", "lt-key");
    f.appendChild(key);
    sets.push((d) => (key.innerHTML = `<i class="f"></i>${w.square}${d.meant ? `<br><i class="o"></i>${w.hollow}` : ""}`));
    end();
  }

  // what the region produced, against what the IMF expected
  {
    const { f, big, end } = fig(w.gdp, w.gdpIs);
    const W = 342;
    const H = 128;
    const X = (i: number) => 5 + (i / LAST) * (W - 10);
    const Y = (v: number) => H - 6 - ((v - 6.6) / (10.1 - 6.6)) * (H - 12);
    const line = (of: (d: Year) => number, from = 0) => YEARS.slice(from).map((d, i) => `${i ? "L" : "M"}${X(i + from)},${Y(of(d))}`).join("");
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "lt-line", "aria-hidden": "true" }, f);
    svg("path", { d: line((d) => d.imf, 1), class: "imf" }, s);
    const t = svg("text", { x: X(LAST), y: Y(YEARS[LAST].imf) + 27, "text-anchor": "end" }, s);
    t.textContent = `${w.imf} ${num(YEARS[LAST].imf, 1)}`;
    svg("path", { d: line((d) => d.gdp), class: "all" }, s);
    const done = svg("path", { class: "run" }, s);
    const dot = svg("circle", { r: 5, class: "dot" }, s);
    const grew = el("small");
    const val = el("span");
    big.append(val, grew);
    draws.push((at) => {
      const v = mix(at, (d) => d.gdp);
      const till = clamp(at, 0, LAST);
      const pts = YEARS.slice(0, Math.floor(till) + 1).map((d, i) => `${X(i)},${Y(d.gdp)}`);
      done.setAttribute("d", `M${pts.join("L")}L${X(till)},${Y(v)}`);
      dot.setAttribute("cx", String(X(till)));
      dot.setAttribute("cy", String(Y(v)));
      val.textContent = lang === "en" ? `$${num(v, 1)} trillion` : `$${num(v, 1)} billones`;
    });
    sets.push((d) => (grew.textContent = d.growth < 0 ? w.fell(num(d.growth, 1)) : w.grew(num(d.growth, 1))));
    end();
    const per = el("p", "lt-per");
    f.appendChild(per);
    sets.push((d) => (per.textContent = w.per(perDollar(d).toLocaleString("en-US"))));
  }

  // whose it is: a hundred coins, and the hundred people
  {
    const f = el("div", "lt-fig");
    f.appendChild(el("h3", "", w.own));
    const of: ((d: Year) => number)[] = [(d) => d.top1, (d) => d.next9, (d) => d.mid40, (d) => d.low50];
    of.forEach((get, i) => {
      const row = el("div", "lt-own");
      if (i === 0) row.classList.add("one");
      const most = Math.max(...YEARS.map(get));
      const C = 20;
      const s = svg("svg", { viewBox: `0 0 ${C * 10} ${Math.ceil(most / C) * 10}`, "aria-hidden": "true" });
      const coins = Array.from({ length: most }, (_, k) => svg("circle", { cx: (k % C) * 10 + 5, cy: Math.floor(k / C) * 10 + 5 }, s));
      const n = el("b");
      row.append(el("span", "", w.who[i]), s, n);
      f.appendChild(row);
      draws.push((at) => {
        const v = mix(at, get);
        coins.forEach((c, k) => c.setAttribute("r", String(3.9 * clamp(v - k))));
        n.textContent = num(v);
      });
    });
    f.appendChild(el("p", "lt-about", w.ownIs));
    figs.appendChild(f);
  }

  // who uses it
  {
    const f = el("div", "lt-fig");
    f.appendChild(el("h3", "", w.use));
    ([["rich", w.rich], ["rest", w.rest]] as const).forEach(([key, name]) => {
      const row = el("div", "lt-use");
      const n = el("b");
      const fill = el("i");
      const track = el("span", "lt-track");
      track.appendChild(fill);
      row.append(el("span", "", name), track, n);
      f.appendChild(row);
      const get = (d: Year) => d[key] ?? 0;
      draws.push((at) => {
        const v = mix(at, get);
        fill.style.transform = `scaleX(${clamp(v / 100)})`;
        n.textContent = v < 0.5 ? w.none : num(v);
      });
    });
    f.appendChild(el("p", "lt-about", w.useIs));
    figs.appendChild(f);
  }
  page.appendChild(figs);

  const at = new Spring(now, (x) => draws.forEach((d) => d(x)));
  function go(i: number, jump = false) {
    now = i;
    keys.forEach((k, j) => k.setAttribute("aria-pressed", String(i === j)));
    sets.forEach((s) => s(YEARS[i]));
    if (jump) at.jump(i);
    else at.to(i, { ...SPRINGS.settle, rest: 0.002 });
  }
  go(now, true);
  // (the page made for the other language takes up the year this one was left on, when it is laid again)
  page.addEventListener("lt:laid", () => go(now, true));

  // ---------- what happens ----------
  const years = el("section", "lt-events");
  years.appendChild(el("h2", "", w.head.years));
  for (const g of w.events) {
    const box = el("div", "lt-year");
    box.appendChild(el("h3", "", String(g.y)));
    const list = el("div");
    for (const e of g.list) {
      const b = el("button", "", `<small>${e.when}</small><span>${e.what}</span>`);
      b.type = "button";
      b.title = w.open;
      b.onclick = () => open(e.u);
      list.appendChild(b);
    }
    box.appendChild(list);
    years.appendChild(box);
  }
  page.appendChild(years);

  // ---------- where the figures come from ----------
  const from = el("section", "lt-from");
  from.appendChild(el("h2", "", w.head.from));
  w.method.forEach((x) => from.appendChild(el("p", "", x)));
  const ul = el("ul");
  ul.setAttribute("aria-label", w.sources);
  for (const s of SOURCES) {
    const a = el("a", "", `<b>${s.name}</b><span>${s.of[lang]}</span>`);
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    const li = el("li");
    li.appendChild(a);
    ul.appendChild(li);
  }
  from.appendChild(ul);
  page.appendChild(from);
  return page;
}
