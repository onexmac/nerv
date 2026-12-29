`app.patch` puts Red Fish on the two-player board (who plays black, four levels, its own clock) and keeps the move
lists of the puzzles and of the games against it. Marcos, 24 Dec: "Don't modify the app": so it waits here, not applied. `git apply` it from the
repo's root, and build the engine into `public/kit/red-queen/fish` (`build.mjs`).

Since the review of a finished game (24 Dec, `public/kit/red-queen/review.js`, built for the lab), the engine is already
in the app's folder: `fish/full.js`, `fish-engine.js` (the engine, in a worker or on the page) and `fish-worker.js` (the
worker's few lines). The patch's own `fish-worker.js` is the older, whole one, so the patch no longer applies as it
stands: when Red Fish goes in as an opponent, drop that file from the patch and have its `tall.js` part ask through
`fishAsk()` (the same messages: `level` for a player, `most` for a reading). `tall.js` has moved too (the review's
code, the bench hook's `move` and `flag`), so its hunks need placing by hand.
