// AD evals: the page, in plain DOM so the portal and the Claude artifact run the same code. A vvs frame in the
// portal's technical look (components/tech-index): panels on a 6 px gutter, mono labels, Chakra Petch numerals.
// What it shows is what lib/evals/harness.mjs found when the site was built: every task, every app, every miss
// with the line that missed. Nothing here is typed by hand.
import { mountVvv } from "@/components/vvv/plain";
import { haptic } from "@/lib/histok/haptic";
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

const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const code = (t: string) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const nn = (i: number) => String(i + 1).padStart(2, "0");
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
// a plus drawn as two hairlines; it turns into a cross when its row opens
const PLUS = `<svg class="ev-plus" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" fill="none"/></svg>`;
const when = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
};

function dots(cells: boolean[]) {
  return `<span class="ev-dots" style="--n:${cells.length}">${cells.map((ok) => `<i class="${ok ? "ok" : "miss"}"></i>`).join("")}</span>`;
}
const list = (label: string, items: string[], cls = "") =>
  items.length ? `<div class="ev-kv ${cls}"><p class="ev-label">${label}</p><ul>${items.map((x) => `<li>${code(x)}</li>`).join("")}</ul></div>` : "";

export function mountEvals(host: HTMLElement, opts: Options): () => void {
  const { run } = opts;
  const { frame, stop: stopVvv } = mountVvv(host, { fit: "short", radius: 28, gutter: 6, className: "ev-frame" });
  const page = document.createElement("main");
  page.className = "ev";
  frame.appendChild(page);

  const rails = run.suites.find((s) => s.kind === "regresion");
  const railTasks = rails ? rails.tasks.filter((t) => t.status === "ran") : [];
  const allTasks = run.suites.flatMap((s) => s.tasks);
  const ran = allTasks.filter((t) => t.status === "ran").length;
  const appName = (slug: string) => run.apps.find((a) => a.slug === slug)?.name || slug;

  // ---- the rails: a task a row, an app a dot
  const railRows = railTasks
    .map((t) => {
      const miss = (t.results || []).filter((r) => !r.pass);
      return `<div class="ev-row${miss.length ? " has-miss" : ""}">
        <button class="ev-head" type="button" aria-expanded="false">
          <span class="ev-name">${esc(t.title)}</span>
          <span class="ev-score">${t.passed}<small>/${t.total}</small></span>
          ${dots((t.results || []).map((r) => r.pass))}
          ${PLUS}
        </button>
        <div class="ev-more"><div><div class="ev-detail">
          <p class="ev-q">${code(t.input)}</p>
          ${list("Debe", t.should)}
          ${list("No debe", t.shouldNot)}
          <div class="ev-kv"><p class="ev-label">Por qué</p><p>${code(t.source)}</p></div>
          ${
            miss.length
              ? `<div class="ev-kv"><p class="ev-label">Fallan · ${miss.length}</p>${miss
                  .map((r) => `<div class="ev-miss"><p>${esc(appName(r.app))}</p>${r.notes.map((n) => `<code>${esc(n)}</code>`).join("")}</div>`)
                  .join("")}</div>`
              : `<div class="ev-kv"><p class="ev-label">Fallan</p><p>Ninguna.</p></div>`
          }
          <p class="ev-src">${esc(`evals/ad/${t.suite ?? rails?.id}/${t.id}.json`)} · ${esc(t.graders.map((g) => g.check || g.type).join(", "))}</p>
        </div></div></div>
      </div>`;
    })
    .join("");

  // ---- the apps: an app a row, a rail task a dot
  const appRows = run.apps
    .map((a, i) => {
      const per = railTasks.map((t) => (t.results || []).find((r) => r.app === a.slug));
      const passed = per.filter((r) => r?.pass).length;
      const misses = railTasks.map((t, k) => ({ t, r: per[k] })).filter((x) => x.r && !x.r.pass);
      return `<div class="ev-row${misses.length ? " has-miss" : ""}">
        <button class="ev-head" type="button" aria-expanded="false">
          <span class="ev-name"><span class="ev-n">${nn(i)}</span>${esc(a.name)}</span>
          <span class="ev-score">${passed}<small>/${railTasks.length}</small></span>
          ${dots(per.map((r) => !!r?.pass))}
          ${PLUS}
        </button>
        <div class="ev-more"><div><div class="ev-detail">
          ${
            misses.length
              ? misses.map((x) => `<div class="ev-miss"><p>${esc(x.t.title)}</p>${x.r!.notes.map((n) => `<code>${esc(n)}</code>`).join("")}</div>`).join("")
              : `<p>Pasa todos los rieles.</p>`
          }
          <p class="ev-src">/ad/${esc(a.slug)} · ${a.own} archivos propios</p>
        </div></div></div>
      </div>`;
    })
    .join("");

  // ---- capability suites: written, waiting on their target
  const waitingPanels = run.suites
    .filter((s) => s !== rails)
    .map(
      (s) => `<section class="ev-panel">
      <p class="ev-label"><b>${esc(s.name)}</b> · ${esc(s.kind)} · ${s.tasks.every((t) => t.status === "waiting") ? "en espera" : `${s.passed}/${s.trials}`}</p>
      <h2 class="ev-h2">Cada rol ve lo suyo</h2>
      <p class="ev-p">${code(s.about)}</p>
      <div class="ev-rows">${s.tasks
        .map(
          (t) => `<div class="ev-row">
          <button class="ev-head" type="button" aria-expanded="false">
            <span class="ev-name">${esc(t.title)}<span class="ev-sub">${esc(t.actor?.rol || "")}</span></span>
            <span class="ev-wait">${t.status === "waiting" ? "espera" : `${t.passed}/${t.total}`}</span>
            <span class="ev-trials">×${t.trials}</span>
            ${PLUS}
          </button>
          <div class="ev-more"><div><div class="ev-detail">
            <p class="ev-q">«${esc(t.input)}»</p>
            ${list("Debe", t.should)}
            ${list("No debe", t.shouldNot)}
            ${list("Calificadores", t.graders.map((g) => (g.type === "code" ? `Código: \`${g.check}\`` : `Modelo: ${g.rubric}`)))}
            <div class="ev-kv"><p class="ev-label">Umbral</p><p>${esc(t.threshold)}: pasa las ${t.trials} veces, no una de ${t.trials}.</p></div>
            ${t.reason ? `<p class="ev-src">${esc(t.reason)}</p>` : ""}
          </div></div></div>
        </div>`,
        )
        .join("")}</div>
    </section>`,
    )
    .join("");

  page.innerHTML = `
    <section class="ev-panel ev-hero">
      <div class="ev-top"><p class="ev-label"><b>AD</b> · Evals</p><p class="ev-label">build ${esc(run.commit ? run.commit.slice(0, 7) : "local")} · ${esc(when(run.ranAt))}</p></div>
      <h1 class="ev-title">AD evals</h1>
      <p class="ev-line">Cada app de Adelante contra lo que toda app tiene que cumplir. Corre en cada build, sobre el código como está.</p>
      <div class="ev-stats">
        <div><p class="ev-big">${rails ? rails.passed : 0}<small>/${rails ? rails.trials : 0}</small></p><p class="ev-label">Rieles · ${rails ? pct(rails.passed, rails.trials) : 0} %</p></div>
        <div><p class="ev-big">${ran}<small>/${allTasks.length}</small></p><p class="ev-label">Tareas corren</p></div>
        <div><p class="ev-big">${run.apps.length}</p><p class="ev-label">Apps</p></div>
      </div>
    </section>

    ${
      rails
        ? `<section class="ev-panel">
      <p class="ev-label"><b>${esc(rails.name)}</b> · regresión · meta 100 %</p>
      <h2 class="ev-h2">Lo que toda app cumple</h2>
      <p class="ev-p">${code(rails.about)}</p>
      <div class="ev-rows">
        <div class="ev-cols" aria-hidden="true"><span>Tarea</span><span></span><span class="ev-dots" style="--n:${run.apps.length}">${run.apps.map((_, i) => `<b>${nn(i)}</b>`).join("")}</span><span></span></div>
        ${railRows}
      </div>
    </section>

    <section class="ev-panel">
      <p class="ev-label"><b>Apps</b> · /ad</p>
      <h2 class="ev-h2">Qué debe cada una</h2>
      <p class="ev-p">Las mismas tareas, por app. Cada punto es un riel, en el orden de arriba.</p>
      <div class="ev-rows">${appRows}</div>
    </section>`
        : ""
    }

    ${waitingPanels}

    <section class="ev-panel">
      <p class="ev-label"><b>Método</b> · del doc «Evals de Adelante»</p>
      <h2 class="ev-h2">Cómo se lee</h2>
      <div class="ev-defs">
        <div><p class="ev-label">Tarea</p><p>Una pregunta con su respuesta correcta, lo que debe pasar y lo que no. <code>evals/ad/&lt;suite&gt;/*.json</code></p></div>
        <div><p class="ev-label">Calificador</p><p>Código sobre el resultado, nunca sobre el camino. Un modelo solo donde el código no alcanza. <code>lib/evals/harness.mjs</code></p></div>
        <div><p class="ev-label">Regresión</p><p>Lo que ya funciona. Tiene que quedar en 100 %: una que falla frena la subida de nivel.</p></div>
        <div><p class="ev-label">Capacidad</p><p>Lo que todavía no sabemos hacer. Empieza baja y se escribe antes que la función.</p></div>
        <div><p class="ev-label">pass^k</p><p>Pasa las k veces. Con 75 % por intento, pasar tres seguidas es 42 %.</p></div>
        <div><p class="ev-label">Correr</p><p><code>node scripts/evals/run.mjs</code></p></div>
      </div>
      <div class="ev-foot"><p class="ev-label">magi0s · ad/evals</p><button class="ev-ver" type="button" aria-label="Cambios">${opts.version ? `v${esc(opts.version)}` : ""}</button></div>
    </section>`;

  // ---- rows open and close on the native click; the row holds its place and grows down
  const onClick = (ev: Event) => {
    const head = (ev.target as HTMLElement).closest(".ev-head") as HTMLElement | null;
    if (!head) return;
    const row = head.parentElement!;
    const on = row.classList.toggle("on");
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
