import path from "node:path";
import { loadPopular, loadShelf, pictureStamps, shelfParts } from "../hunny/load.ts";

// LATAM 2031's one book, read where the site is built, as Hunny's shelf is (lib/hunny/load.ts): its text and manifest
// are in data/latam2031/book/latam2031, its drawings in public/kit/latam2031/img.
export const BOOK = path.join(process.cwd(), "data/latam2031/book");
export const IMG = path.join(process.cwd(), "public/kit/latam2031/img");
let site: ReturnType<typeof shelfParts> | null = null;
export function siteBook() {
  if (!site) {
    const books = loadShelf(BOOK);
    site = shelfParts(books, loadPopular(books, BOOK), pictureStamps(books, IMG), "/kit/latam2031/books/");
  }
  return site;
}
