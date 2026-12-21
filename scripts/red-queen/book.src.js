// The rulebook as a book in depth, Hunny's own (Marcos, 20 Dec: "Why you keep doing it yourself instead of doing the 3d
// approach of hunny. Hunny books aren't 2d"): the cover painted and stamped (lib/hunny/cover.ts) and the book rendered
// in three, its boards, its block of leaves, its head, under one light, turned in the hand and carried open
// (lib/hunny/book3d.ts), bundled as they are: node scripts/red-queen/build-curl.mjs. Hunny's picture store and its page
// snapshots are left behind (book-shims.js): the book here has one drawing, the queen, and opens on no sheets.
export { covers } from "../../lib/hunny/cover";
export { shelf3d } from "../../lib/hunny/book3d";
export { planOf, BASE_MS } from "../../lib/hunny/sheets";
