// The rulebook's turning page is Hunny's own (Marcos, 20 Dec: "The rulebook has to behave like a hunny book"): the
// sheet that bends as paper does (lib/hunny/curl.ts) and the springs and finger tracker it is driven by
// (lib/hunny/spring.ts), bundled as they are: node scripts/red-queen/build-curl.mjs
export { PageCurl, foldAt, foldY, pulled, solveU, rgb } from "../../lib/hunny/curl";
export { Spring, Tracker, SPRINGS, rubber, Clock } from "../../lib/hunny/spring";
export { grainTile, GRAIN } from "../../lib/hunny/grain";
