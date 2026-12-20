# AD evals changelog

AD evals runs Adelante's evals on the portal's own code every time the site is built, and shows what passed, what missed and the line that missed. The method is the doc "Evals de Adelante"; the tasks live in `evals/ad/<suite>/*.json` and the harness in `lib/evals/harness.mjs`. It lives at https://magi0s.vercel.app/ad/evals.

Versions: +0.0.1 a small change, +0.0.2 or +0.0.3 a bigger one, +0.0.5 a big one, +0.1.0 one too big for that, +0.5.0 only something massive. The second and third numbers roll over like an odometer (0.1.9, then 0.2.0). The whole system: `docs/changelog.md`.

## Bugs Marcos reported

None yet. Found while building 0.1.0, so the next change doesn't repeat them:

- **0.1.0** A grader that reads its own source flags itself: write the patterns it hunts so they never spell what they hunt (a secret's name split in two, a message that doesn't quote the call it warns about).
- **0.1.0** A first run that fails is a list of debt, not a broken suite: read the lines that missed before trusting or changing a grader.
- **0.1.5** Name the fonts in the stylesheet too (`--font-inter: "Inter"` and its two siblings): the portal sets them on `<html>`, the artifact doesn't, and a stack built on an unset variable falls all the way back to a serif.

Open: none.

## 0.1.9 · 2026-12-20 13:27

**Claude:** The page put on its reading glasses: a serif for the titles, wider margins and a glossary at the end. Same scores, set like a magazine.

Asked by Marcos, 20 Dec: "More margins on the sides, enter title font. Better use of typography, more editorial"

- Wider sides: 32 px from the frame's edge on the head and the sheet, up from 22 to 26.
- A display serif, Instrument Serif, for the title and the headlines: "AD *evals*" at 76 px on the dark, its second word in italic, and each section under a 40 px headline ("Lo que toda app cumple", "Qué debe cada una", "Cada rol ve lo suyo", "Cómo se lee").
- Over each headline, a short mono label (the suite, its kind, its goal) sits on a black rule. Under it comes the dek in 16 px Inter at a reading measure. Sections are 64 px apart.
- The head reads like a magazine page's opening: a mono "ADELANTE" label with its green dot, the title, a rule, the sentence in 18 px with the green figures, and the build's facts in mono.
- Método is now a glossary: each term in a 26 px italic serif over its definition, divided by hairlines. The GitHub card's title is in the serif too.
- The portal loads the serif from the repo's own Fontsource files (`next/font/local`), and the artifact loads it from Google Fonts by name. ([#PRNUM](https://github.com/onexmac/nerv/pull/PRNUM))

## 0.1.6 · 2026-12-20 13:20

**Claude:** The page now ends at the source: one tap at the bottom takes you to the tasks and the harness on GitHub.

Asked by Marcos, 20 Dec: "At the end of the eval magi0s share a button that directs to GitHub Nerv evals"

- A dark card closes the sheet, under Método: the green square with a code mark, "Las evals en GitHub", `onexmac/nerv · evals/ad` and the command that runs them, and the house arrow out. It opens https://github.com/onexmac/nerv/tree/main/evals/ad. Shipped in the same push as 0.1.5. ([#601](https://github.com/onexmac/nerv/pull/601))

## 0.1.5 · 2026-12-20 13:20

**Claude:** New paint and more room. The score is a sentence on the dark, the green is Adelante's, and every task got a card of its own to breathe in.

Asked by Marcos, 20 Dec: "Roomy ui, and colors like the one that has a dark upper part but with #add010 as accent"

- The head sits on the frame's warm charcoal (`#262523`): the name with a green dot, the build's commit in a pill, a greeting by the hour in Costa Rica, and the score as a 26 px sentence whose figures are green with a dotted green underline. Below it, the task count, the build time and the rails' percentage (green) with hairline icons.
- Under the head, a warm light sheet (`#e9e6e0`) with 32 px top corners holds the sections: Rieles, Apps, Permisos, Método, each with its title on the left and its kind on the right, 48 px apart.
- Every task and every app is a card (22 px corners, 16 px in): a 52 px square with the score (green when all pass, a red tint when some miss; a lock on the waiting permission tasks), the name, a line that names who fails, and the dots, one per app or per rail. The square's corners follow harmonics: 11 px, 16 px into a 22 px card.
- A card opens under a hairline, as one element growing down. The permission tasks carry a green "Espera" tag.
- The accent is `#add010` everywhere; green words on the light sheet use a deeper `#546600`, so they read. Shipped in the same push as 0.1.6. ([#601](https://github.com/onexmac/nerv/pull/601))

## 0.1.0 · 2026-12-20 13:01

**Claude:** The evals are out of the doc and on the portal. Nine rails run on every app at every build, and the five permission tasks wait for the data API. First score: 60 out of 81, this page included at 9 of 9, so the older apps have homework.

Asked by Marcos, 20 Dec: "No let's have a new doc of evals and under Nerv and magi0s the real evals"

- Tasks in the doc's format (`evals/ad/<suite>/*.json`): the question, what should happen, what shouldn't, the graders, the trials and the threshold. ([#598](https://github.com/onexmac/nerv/pull/598))
- Rails (regression, code graders, 9 tasks): registered in the portal, no secrets, no database client, a changelog, a version on screen, the vvv frame, colours as tokens, haptics that work on iPhone, hairline icons. Each runs on every Adelante app, over the app's own files, traced through its imports.
- Permissions (capability, 5 tasks): a site manager asking about another site, a colleague's salary, the store asking for margins, the accountant's totals, and a question that hides another site in a total. Each takes five trials and must pass all five. They wait for the data API, and the page says so instead of counting them as passed.
- The page: the score at the top, the rails task by task and app by app (a dot for each), every miss opening to the file and line that missed, the permission tasks with their questions, and the method. The same code runs on magi0s and in the artifact.
- `node scripts/evals/run.mjs` runs the same evals from the shell and fails on a missed regression.
