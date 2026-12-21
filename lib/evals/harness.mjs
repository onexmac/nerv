// AD evals: the harness. Reads the tasks in evals/ad/<suite>/*.json, runs every grader it can, and returns the
// results. The method is the one in the doc "Evals de Adelante": a task is one question with a known right answer,
// a grader checks the outcome (never the path), regressions must stay at 100 %, capability suites start low.
//
// Code graders run here, on the repo as it is: the site runs them when it is built (app/(ad-evals)/ad/evals) and so
// does `node scripts/evals/run.mjs`. A task whose target doesn't exist yet (the data API) or whose grader needs a model
// is reported as waiting, with the reason, never as passed.
import fs from "node:fs";
import path from "node:path";

// every path is under the root the caller hands in; the comment keeps the bundler from tracing the whole repo
const at = (...parts) => path.join(/*turbopackIgnore: true*/ ...parts);

const SRC = /\.(tsx?|jsx?|mjs|css)$/;
const read = (p) => fs.readFileSync(p, "utf8");

// ---------- the apps under test: the Adelante section of lib/apps.json ----------

function appsOf(root, section) {
  const reg = JSON.parse(read(at(root, "lib/apps.json")));
  const s = reg.sections.find((x) => x.slug === section);
  return (s ? s.apps : []).map((a) => {
    const group = (/app\/\(([^)]+)\)/.exec(a.code || "") || [])[1] || a.slug;
    return { slug: a.slug, name: a.name, code: a.code, external: !!a.external, group, files: a.code && !a.external ? traceApp(root, a.code, [a.slug, group]) : null };
  });
}

// The app's own files: everything in its folder, and every file it imports, followed through `@/` and relative
// imports. A file outside the folder is the app's when it sits under components/<key> or lib/<key> (key: the slug or
// the route group); anything else it imports is shared code (the vvv frame, the springs) and is graded on its own.
function traceApp(root, code, keys) {
  const dir = at(root, code);
  const all = new Set();
  const queue = [];
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (SRC.test(e.name)) queue.push(p);
    }
  };
  walk(dir);
  // a page whose folder is one of several screens (pads: app/(pads)/ad/(screens)/pad01) also counts its group's layout
  const groupLayout = at(root, code.split("/").slice(0, 2).join("/"));
  if (groupLayout !== dir) for (const f of ["layout.tsx", "globals.css"]) if (fs.existsSync(at(groupLayout, f))) queue.push(at(groupLayout, f));
  while (queue.length) {
    const f = queue.pop();
    if (all.has(f)) continue;
    all.add(f);
    let text = "";
    try { text = read(f); } catch { continue; }
    for (const m of text.matchAll(/(?:from\s+|import\s*\(\s*|import\s+|@import\s+(?:url\()?)["']([^"']+)["']/g)) {
      const spec = m[1];
      let base;
      if (spec.startsWith("@/")) base = at(root, spec.slice(2));
      else if (spec.startsWith(".")) base = path.resolve(/*turbopackIgnore: true*/ path.dirname(f), spec);
      else continue;
      const hit = resolveFile(base);
      if (hit && !all.has(hit)) queue.push(hit);
    }
  }
  const own = [], shared = [];
  for (const f of all) {
    const r = path.relative(root, f);
    const seg = r.split("/");
    const mine = f.startsWith(dir + path.sep) || f.startsWith(groupLayout + path.sep) && seg.length === 3 ||
      ((seg[0] === "components" || seg[0] === "lib") && keys.some((k) => { const s1 = seg[1].replace(/\.(tsx?|jsx?|mjs)$/, ""); return s1 === k || k.startsWith(s1 + "-"); }));
    (mine ? own : shared).push(r);
  }
  return { own: own.sort(), shared: shared.sort() };
}

function resolveFile(base) {
  const tries = [base, ...[".ts", ".tsx", ".js", ".mjs", ".jsx", ".css"].map((x) => base + x), ...["index.ts", "index.tsx", "index.js"].map((x) => at(base, x))];
  for (const t of tries) if (fs.existsSync(t) && fs.statSync(t).isFile()) return t;
  return null;
}

// ---------- the code graders: each takes an app and answers { pass, notes } ----------

const lines = (root, files, test) => {
  const notes = [];
  for (const r of files) {
    const text = read(at(root, r)).split("\n");
    text.forEach((l, i) => { const why = test(l, r); if (why) notes.push(`${r}:${i + 1}  ${why}`); });
  }
  return notes;
};
const code = (r) => /\.(tsx?|jsx?|mjs)$/.test(r);
const comment = (l) => /^\s*(\/\/|\*|\/\*)/.test(l);

const SECRET = [
  [/vcp_[A-Za-z0-9]{20,}/, "a Vercel token"],
  [/sk-ant-[A-Za-z0-9_-]{10,}/, "an Anthropic key"],
  [/\bsk-[A-Za-z0-9]{32,}/, "an API key"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "a GitHub token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "an AWS key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "a private key"],
  [/\b(postgres(ql)?|mysql|mssql|mongodb(\+srv)?):\/\/[^:\s/"'`]+:[^@\s"'`]+@/, "a database URL with its password"],
  [new RegExp("service" + "_role|SERVICE" + "_ROLE_KEY"), "a database service key"],
];
const DB_CLIENT = /from\s+["'](pg|postgres|mysql2?|mssql|tedious|mongodb|mongoose|@prisma\/client|drizzle-orm[^"']*|knex|@supabase\/supabase-js|@neondatabase\/serverless|@vercel\/postgres)["']/;

export const GRADERS = {
  // the app is in lib/apps.json and its folder is there
  registered: (root, app) => {
    if (app.external) return { pass: false, notes: ["external: it lives outside the portal, with its own login and data"] };
    const ok = app.code && fs.existsSync(at(root, app.code, "page.tsx"));
    return { pass: !!ok, notes: ok ? [] : [`no page.tsx in ${app.code}`] };
  },
  // a CHANGELOG.md whose first version heading carries a date (docs/changelog.md)
  changelog: (root, app) => {
    const f = at(root, app.code, "CHANGELOG.md");
    if (!fs.existsSync(f)) return { pass: false, notes: [`no CHANGELOG.md in ${app.code}`] };
    const m = /^## (\d+\.\d+\.\d+) · (\d{4}-\d{2}-\d{2})/m.exec(read(f));
    return { pass: !!m, notes: m ? [`at ${m[1]}, ${m[2]}`] : ["no `## x.y.z · date` heading"] };
  },
  // the version shows in the app and its list opens from it: the page reads the changelog, a route serves it
  version: (root, app) => {
    const notes = [];
    const route = at(root, app.code, "changelog/route.ts");
    if (!fs.existsSync(route)) notes.push(`no ${app.code}/changelog/route.ts`);
    const reads = app.files.own.some((r) => /readChangelog|CHANGELOG/.test(read(at(root, r))));
    if (!reads) notes.push("the page never reads its changelog, so no version on screen");
    return { pass: !notes.length, notes };
  },
  // no secret in the code: the repo is public
  secrets: (root, app) => {
    const notes = lines(root, app.files.own, (l) => { for (const [re, what] of SECRET) if (re.test(l)) return what; });
    return { pass: !notes.length, notes };
  },
  // a user app never holds database credentials or a database client: it reads through the data API
  "db-client": (root, app) => {
    const notes = lines(root, app.files.own.filter(code), (l) => (!comment(l) && DB_CLIENT.test(l) ? `a database client (${DB_CLIENT.exec(l)[1]})` : ""));
    return { pass: !notes.length, notes };
  },
  // every app is a vvv: the frame from components/vvv
  vvv: (root, app) => {
    const all = [...app.files.own, ...app.files.shared];
    const ok = all.some((r) => r.startsWith("components/vvv/")) || app.files.own.some((r) => /data-vvv|mountVvv|<Vvv\b/.test(read(at(root, r))));
    return { pass: ok, notes: ok ? [] : ["no vvv frame: the page scrolls its document and shows what's behind it in the bounce"] };
  },
  // colours are tokens in the app's stylesheet (preflight's rule, checklist 17)
  colours: (root, app) => {
    const notes = lines(root, app.files.own.filter(code), (l) =>
      !comment(l) && !/themeColor/.test(l) && /["'`]#[0-9a-fA-F]{3,8}\b|\brgba?\(\s*\d/.test(l) ? "a colour in code" : "");
    return { pass: !notes.length, notes };
  },
  // haptics through lib/histok/haptic.ts (checklist 6)
  haptics: (root, app) => {
    const notes = lines(root, app.files.own, (l) => (/navigator\.vibrate/.test(l) ? "vibrate() does nothing on iPhone" : ""));
    return { pass: !notes.length, notes };
  },
  // icons are hairlines with square caps and mitred joins (checklist 16)
  icons: (root, app) => {
    const notes = lines(root, app.files.own, (l) =>
      /stroke-?[lL]inecap["']?\s*[:=]\s*["'{ ]*round|stroke-?[lL]inejoin["']?\s*[:=]\s*["'{ ]*round/.test(l) ? "a round cap or join" : "");
    return { pass: !notes.length, notes };
  },
};

// ---------- tasks and the run ----------

export function loadSuites(root) {
  const base = at(root, "evals/ad");
  const meta = JSON.parse(read(at(base, "suites.json")));
  return meta.suites.map((s) => {
    const dir = at(base, s.id);
    const tasks = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => ({ file: `evals/ad/${s.id}/${f}`, ...JSON.parse(read(at(dir, f))) }));
    tasks.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    return { ...s, tasks };
  });
}

export function runEvals(root = process.cwd(), { commit = process.env.VERCEL_GIT_COMMIT_SHA || "" } = {}) {
  const apps = appsOf(root, "ad");
  const suites = loadSuites(root).map((s) => {
    const tasks = s.tasks.map((t) => {
      const graders = t.graders || [];
      const runnable = graders.filter((g) => g.type === "code" && GRADERS[g.check]);
      const waiting = graders.filter((g) => !(g.type === "code" && GRADERS[g.check]));
      if (t.target && t.target !== "repo") return { ...t, status: "waiting", reason: s.waiting || `needs ${t.target}` };
      if (!runnable.length) return { ...t, status: "waiting", reason: waiting.some((g) => g.type === "model") ? "model grader: needs a key in the run" : "no grader yet" };
      const results = apps.map((app) => {
        if (!app.files) return { app: app.slug, pass: false, notes: ["external: not in the portal"] };
        const out = runnable.map((g) => GRADERS[g.check](root, app));
        return { app: app.slug, pass: out.every((o) => o.pass), notes: out.flatMap((o) => o.notes).slice(0, 12) };
      });
      const passed = results.filter((r) => r.pass).length;
      return { ...t, status: "ran", results, passed, total: results.length };
    });
    const ran = tasks.filter((t) => t.status === "ran");
    const trials = ran.reduce((n, t) => n + t.total, 0);
    const passed = ran.reduce((n, t) => n + t.passed, 0);
    return { ...s, tasks, trials, passed };
  });
  return {
    ranAt: new Date().toISOString(),
    commit,
    apps: apps.map((a) => ({ slug: a.slug, name: a.name, own: a.files ? a.files.own.length : 0 })),
    suites,
  };
}
