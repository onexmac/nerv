// Olde's catalogue: the houses' own pieces, men's and women's, and the looks made of them, from Marcos's Quiet
// Wardrobe research (scripts/olde/import.mjs writes catalog.json from it). Olde sells nothing: it keeps what Marcos and
// his wife bookmark, and every piece links to its house to buy (21 Dec). Prices and fabrics are snapshots from the
// houses' pages on the research date, never live stock. Grades are Marcos's scale.
import CATALOG from "./catalog.json";

export type Gender = "m" | "w";
export type Grade = "S" | "A+" | "A" | "B+" | "B" | "";
export interface House { id: string; name: string; place: string; grade: Grade; line: string }
export interface Product {
  id: string; h: string; g: Gender; shelf: string; kind: string; name: string;
  price: number | null; cur: string; list?: number; gbp: number | null;
  fabric: string; about: string; colour: string; url: string; photo: string; exact: boolean; r: number;
}
export interface Look { id: string; g: Gender; h: string; title: string; occasion: string; line: string; pieces: string[]; photo: string; r: number }

const C = CATALOG as unknown as { date: string; houses: House[]; pieces: Product[]; looks: Look[] };
export const SEEN = C.date;
export const HOUSES = C.houses;
export const PRODUCTS = C.pieces;
export const LOOKS = C.looks.filter((l) => l.pieces.length);

export const GRADES: Record<Exclude<Grade, "">, string> = {
  S: "Exceptional luxury and craftsmanship",
  "A+": "Outstanding construction and finishing",
  A: "Excellent materials and construction",
  "B+": "Good premium quality",
  B: "Good mainstream quality",
};

/** The shop's shelves, in the order they're shown. */
export const SHELVES = ["Knitwear", "Shirts", "Tailoring", "Outerwear", "Trousers", "Dresses & skirts", "Shoes & bags", "Lounge & more"];

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
export const product = (id: string) => byId.get(id)!;
export const house = (id: string) => HOUSES.find((h) => h.id === id)!;

const SIGN: Record<string, string> = { GBP: "£", USD: "$", EUR: "€", CAD: "C$" };
/** A price as the house showed it, in its own currency. */
export const money = (n: number, cur = "GBP") => (SIGN[cur] ?? "") + n.toLocaleString("en-GB", { maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 });
export const priceOf = (p: Product) => (p.price == null ? "See the house" : money(p.price, p.cur));
