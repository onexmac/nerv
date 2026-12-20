# AD evals changelog

AD evals runs Adelante's evals on the portal's own code every time the site is built, and shows what passed, what missed and the line that missed. The method is the doc "Evals de Adelante"; the tasks live in `evals/ad/<suite>/*.json` and the harness in `lib/evals/harness.mjs`. It lives at https://magi0s.vercel.app/ad/evals.

Versions: +0.0.1 a small change, +0.0.2 or +0.0.3 a bigger one, +0.0.5 a big one, +0.1.0 one too big for that, +0.5.0 only something massive. The second and third numbers roll over like an odometer (0.1.9, then 0.2.0). The whole system: `docs/changelog.md`.

## Bugs Marcos reported

None yet. Found while building 0.1.0, so the next change doesn't repeat them:

- **0.1.0** A grader that reads its own source flags itself: write the patterns it hunts so they never spell what they hunt (a secret's name split in two, a message that doesn't quote the call it warns about).
- **0.1.0** A first run that fails is a list of debt, not a broken suite: read the lines that missed before trusting or changing a grader.

Open: none.

## 0.1.0 · 2026-12-20 13:01

**Claude:** The evals are out of the doc and on the portal. Nine rails run on every app at every build, and the five permission tasks wait for the data API. First score: 60 out of 81, this page included at 9 of 9, so the older apps have homework.

Asked by Marcos, 20 Dec: "No let's have a new doc of evals and under Nerv and magi0s the real evals"

- Tasks in the doc's format (`evals/ad/<suite>/*.json`): the question, what should happen, what shouldn't, the graders, the trials and the threshold. ([#598](https://github.com/onexmac/nerv/pull/598))
- Rails (regression, code graders, 9 tasks): registered in the portal, no secrets, no database client, a changelog, a version on screen, the vvv frame, colours as tokens, haptics that work on iPhone, hairline icons. Each runs on every Adelante app, over the app's own files, traced through its imports.
- Permissions (capability, 5 tasks): a site manager asking about another site, a colleague's salary, the store asking for margins, the accountant's totals, and a question that hides another site in a total. Each takes five trials and must pass all five. They wait for the data API, and the page says so instead of counting them as passed.
- The page: the score at the top, the rails task by task and app by app (a dot for each), every miss opening to the file and line that missed, the permission tasks with their questions, and the method. The same code runs on magi0s and in the artifact.
- `node scripts/evals/run.mjs` runs the same evals from the shell and fails on a missed regression.
