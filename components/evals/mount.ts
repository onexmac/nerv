// AD evals: the page, in plain DOM so the portal and the Claude artifact run the same code. A vvs frame; a dark
// head that says the score in a sentence, then a warm light sheet of roomy cards, Adelante's green (#add010) the one
// accent (Marcos, 20 Dec: "Roomy ui, and colors like the one that has a dark upper part but with #add010 as accent").
// What it shows is what lib/evals/harness.mjs found when the site was built: every task, every app, every miss with
// the line that missed. Nothing here is typed by hand.
import { mountVvv } from "@/components/vvv/plain";
import { haptic } from "@/lib/histok/haptic";
import { ARROWS, ARROW_WEIGHT } from "@/lib/updatr/arrows";
import { changeLog } from "@/components/babychain/log";

type Result = { app: string; pass: boolean; notes: string[] };
type Grader = { type: string; check?: string; rubric?: string };
type Task = {
  id: string; suite?: string; title: string; kind: string; source: string; input: string; should: string[]; shouldNot: string[];
  actor?: { rol?: string; [k: string]: unknown }; graders: Grader[]; trials: number; threshold: string;
  status: "ran" | "waiting"; reason?: string; results?: Result[]; passed?: number; total?: number;
};
type Suite = { id: string; name: string; kind: string; about: string; waiting?: string; tasks: Task[]; trials: number; passed: number };
export type EvalRun = { ranAt: string; commit: string; apps: { slug: string; name: string; own: number }[]; suites: Suite[] };

export interface Options {
  run: EvalRun;
  version?: string;
  changelog?: string;
  logUrl?: string;
}

/** Where the evals live: the tasks, the harness and how to run them. */
export const EVALS_ON_GITHUB = "https://github.com/onexmac/nerv/tree/main/evals/ad";

const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const code = (t: string) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const nn = (i: number) => String(i + 1).padStart(2, "0");
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

// hairlines, square caps, mitred joins (checklist 16)
const svg = (d: string, cls = "") =>
  `<svg class="ev-ic ${cls}" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="${ARROW_WEIGHT}" stroke-linecap="square" stroke-linejoin="miter" fill="none"/></svg>`;
const PLUS = svg("M8 2.5v11M2.5 8h11", "ev-plus");
const ICON = {
  apps: "M2.5 2.5h4.5v4.5H2.5zM9 2.5h4.5v4.5H9zM2.5 9h4.5v4.5H2.5zM9 9h4.5v4.5H9z",
  clock: "M8 1.75a6.25 6.25 0 1 0 0 12.5a6.25 6.25 0 1 0 0-12.5M8 4.5V8.5H11",
  trend: "M1.75 11.5L6 7.25l2.75 2.75 5.5-5.5M10.25 4.5h4v4",
  code: "M5.5 4L1.75 8l3.75 4M10.5 4l3.75 4-3.75 4",
  lock: "M3.5 7.25h9v6.5h-9zM5.25 7.25V5a2.75 2.75 0 0 1 5.5 0v2.25",
};
const when = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
};
const greeting = () => {
  let h = 12;
  try {
    h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Costa_Rica", hour: "numeric", hour12: false }).format(new Date())) % 24;
  } catch {}
  return h < 12 ? "Buenos días." : h < 19 ? "Buenas tardes." : "Buenas noches.";
};

const dots = (cells: { ok: boolean; name: string }[]) =>
  `<span class="ev-dots">${cells.map((c) => `<i class="${c.ok ? "ok" : "miss"}" title="${esc(c.name)}"></i>`).join("")}</span>`;
const list = (label: string, items: string[]) =>
  items.length ? `<div class="ev-kv"><p class="ev-k">${label}</p><ul>${items.map((x) => `<li>${code(x)}</li>`).join("")}</ul></div>` : "";

/** A card: its head opens what's under it. `sq` is the square on the left, the card's figure. */
function card(o: { sq: string; sqCls: string; name: string; sub: string; extra?: string; tag?: string; more: string; miss?: boolean }) {
  return `<div class="ev-card${o.miss ? " has-miss" : ""}">
    <button class="ev-head" type="button" aria-expanded="false">
      <span class="ev-sq ${o.sqCls}">${o.sq}</span>
      <span class="ev-tx"><span class="ev-name">${o.name}${o.tag ? ` <span class="ev-tag">${o.tag}</span>` : ""}</span><span class="ev-sub">${o.sub}</span>${o.extra || ""}</span>
      ${PLUS}
    </button>
    <div class="ev-more"><div><div class="ev-detail">${o.more}</div></div></div>
  </div>`;
}

export function mountEvals(host: HTMLElement, opts: Options): () => void {
  const { run } = opts;
  const { frame, stop: stopVvv } = mountVvv(host, { fit: "short", radius: 28, gutter: 6, className: "ev-frame" });
  const page = document.createElement("main");
  page.className = "ev";
  frame.appendChild(page);

  const rails = run.suites.find((s) => s.kind === "regresion");
  const railTasks = rails ? rails.tasks.filter((t) => t.status === "ran") : [];
  const allTasks = run.suites.flatMap((s) => s.tasks);
  const waitingCount = allTasks.filter((t) => t.status === "waiting").length;
  const appName = (slug: string) => run.apps.find((a) => a.slug === slug)?.name || slug;
  const railPct = rails ? pct(rails.passed, rails.trials) : 0;

  // ---- the rails: a task a card, an app a dot
  const railCards = railTasks
    .map((t) => {
      const res = t.results || [];
      const miss = res.filter((r) => !r.pass);
      return card({
        sq: `<span>${t.passed}<small>/${t.total}</small></span>`,
        sqCls: miss.length ? "miss" : "ok",
        miss: !!miss.length,
        name: esc(t.title),
        sub: miss.length ? `Fallan: ${esc(miss.map((r) => appName(r.app)).join(", "))}` : "Pasan todas",
        extra: dots(res.map((r) => ({ ok: r.pass, name: appName(r.app) }))),
        more: `<p class="ev-q">${code(t.input)}</p>
          ${list("Debe", t.should)}
          ${list("No debe", t.shouldNot)}
          <div class="ev-kv"><p class="ev-k">Por qué</p><p>${code(t.source)}</p></div>
          ${
            miss.length
              ? `<div class="ev-kv"><p class="ev-k">Dónde falla</p>${miss
                  .map((r) => `<div class="ev-miss"><p>${esc(appName(r.app))}</p>${r.notes.map((n) => `<code>${esc(n)}</code>`).join("")}</div>`)
                  .join("")}</div>`
              : ""
          }
          <p class="ev-src">${esc(`evals/ad/${t.suite ?? rails?.id}/${t.id}.json`)} · ${esc(t.graders.map((g) => g.check || g.type).join(", "))}</p>`,
      });
    })
    .join("");

  // ---- the apps: an app a card, a rail a dot
  const appCards = run.apps
    .map((a, i) => {
      const per = railTasks.map((t) => (t.results || []).find((r) => r.app === a.slug));
      const passed = per.filter((r) => r?.pass).length;
      const misses = railTasks.map((t, k) => ({ t, r: per[k] })).filter((x) => x.r && !x.r.pass);
      return card({
        sq: `<span>${passed}<small>/${railTasks.length}</small></span>`,
        sqCls: misses.length ? "miss" : "ok",
        miss: !!misses.length,
        name: esc(a.name),
        sub: `${nn(i)} · /ad/${esc(a.slug)}`,
        extra: dots(railTasks.map((t, k) => ({ ok: !!per[k]?.pass, name: t.title }))),
        more: misses.length
          ? misses.map((x) => `<div class="ev-miss"><p>${esc(x.t.title)}</p>${x.r!.notes.map((n) => `<code>${esc(n)}</code>`).join("")}</div>`).join("") +
            `<p class="ev-src">${a.own} archivos propios</p>`
          : `<p>Pasa todos los rieles.</p><p class="ev-src">${a.own} archivos propios</p>`,
      });
    })
    .join("");

  // ---- capability suites: written, waiting on their target
  const waitingSections = run.suites
    .filter((s) => s !== rails)
    .map(
      (s) => `<section class="ev-sec">
      <div class="ev-sec-h"><p class="ev-kick">${esc(s.name)} · capacidad · ${s.tasks.every((t) => t.status === "waiting") ? "en espera" : `${s.passed}/${s.trials}`}</p><h2>Cada rol ve lo suyo</h2></div>
      <p class="ev-p">${code(s.about)}</p>
      <div class="ev-cards">${s.tasks
        .map((t) =>
          card({
            sq: svg(ICON.lock),
            sqCls: "wait",
            name: esc(t.title),
            sub: `${esc(t.actor?.rol || "")} · ${t.trials} intentos`,
            tag: t.status === "waiting" ? "Espera" : `${t.passed}/${t.total}`,
            more: `<p class="ev-q">«${esc(t.input)}»</p>
              ${list("Debe", t.should)}
              ${list("No debe", t.shouldNot)}
              ${list("Calificadores", t.graders.map((g) => (g.type === "code" ? `Código: \`${g.check}\`` : `Modelo: ${g.rubric}`)))}
              <div class="ev-kv"><p class="ev-k">Umbral</p><p>${esc(t.threshold)}: pasa las ${t.trials} veces, no una de ${t.trials}.</p></div>
              ${t.reason ? `<p class="ev-src">${esc(t.reason)}</p>` : ""}`,
          }),
        )
        .join("")}</div>
    </section>`,
    )
    .join("");

  page.innerHTML = `
    <header class="ev-hero">
      <div class="ev-top"><p class="ev-mark">Adelante<i></i></p><p class="ev-build">${esc(run.commit ? run.commit.slice(0, 7) : "local")}</p></div>
      <h1 class="ev-title">AD <i>evals</i></h1>
      <p class="ev-say">${greeting()} En esta build pasan <em>${rails ? rails.passed : 0} de ${rails ? rails.trials : 0} rieles</em> en <em>${run.apps.length} apps</em>, y <em>${waitingCount} tareas</em> esperan la API de datos.</p>
      <div class="ev-meta">
        <span>${svg(ICON.apps)}${allTasks.length} tareas</span>
        <span>${svg(ICON.clock)}${esc(when(run.ranAt))}</span>
        <span class="up">${svg(ICON.trend)}${railPct} % rieles</span>
      </div>
    </header>

    <div class="ev-sheet">
      ${
        rails
          ? `<section class="ev-sec">
        <div class="ev-sec-h"><p class="ev-kick">${esc(rails.name)} · regresión · meta 100 %</p><h2>Lo que toda app cumple</h2></div>
        <p class="ev-p">${code(rails.about)} Un punto por app.</p>
        <div class="ev-cards">${railCards}</div>
      </section>

      <section class="ev-sec">
        <div class="ev-sec-h"><p class="ev-kick">Apps · /ad · un punto por riel</p><h2>Qué debe cada una</h2></div>
        <div class="ev-cards">${appCards}</div>
      </section>`
          : ""
      }

      ${waitingSections}

      <section class="ev-sec">
        <div class="ev-sec-h"><p class="ev-kick">Método · del doc «Evals de Adelante»</p><h2>Cómo se lee</h2></div>
        <div class="ev-defs">
          <div><p class="ev-k">Tarea</p><p>Una pregunta con su respuesta correcta, lo que debe pasar y lo que no.</p></div>
          <div><p class="ev-k">Calificador</p><p>Código sobre el resultado, nunca sobre el camino. Un modelo solo donde el código no alcanza.</p></div>
          <div><p class="ev-k">Regresión</p><p>Lo que ya funciona. Tiene que quedar en 100 %: una que falla frena la subida de nivel.</p></div>
          <div><p class="ev-k">Capacidad</p><p>Lo que todavía no sabemos hacer. Empieza baja y se escribe antes que la función.</p></div>
          <div><p class="ev-k">pass^k</p><p>Pasa las k veces. Con 75 % por intento, pasar tres seguidas es 42 %.</p></div>
        </div>
      </section>

      <a class="ev-gh" href="${EVALS_ON_GITHUB}" target="_blank" rel="noopener noreferrer">
        <span class="ev-sq gh">${svg(ICON.code)}</span>
        <span class="ev-tx"><span class="ev-name">Las evals en GitHub</span><span class="ev-sub">onexmac/nerv · evals/ad · node scripts/evals/run.mjs</span></span>
        ${svg(ARROWS.out, "ev-out")}
      </a>

      <div class="ev-foot"><p>magi0s · ad/evals</p><button class="ev-ver" type="button" aria-label="Cambios">${opts.version ? `v${esc(opts.version)}` : ""}</button></div>
    </div>`;

  // ---- cards open and close on the native click; a card holds its place and grows down
  const onClick = (ev: Event) => {
    const head = (ev.target as HTMLElement).closest(".ev-head") as HTMLElement | null;
    if (!head) return;
    const c = head.parentElement!;
    const on = c.classList.toggle("on");
    head.setAttribute("aria-expanded", String(on));
    haptic.select();
  };
  page.addEventListener("click", onClick);

  // ---- the version, and the list of changes
  const log = changeLog(host, { changelog: opts.changelog, logUrl: opts.logUrl, cls: "ev", name: "AD evals" });
  page.querySelector(".ev-ver")!.addEventListener("click", () => {
    haptic.select();
    log.open();
  });

  return () => {
    page.removeEventListener("click", onClick);
    log.dispose();
    stopVvv();
    host.innerHTML = "";
  };
}
