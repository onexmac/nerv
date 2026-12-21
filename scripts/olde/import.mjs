// Olde's catalogue, from Marcos's Quiet Wardrobe handoff (21 Dec): the six houses' own pieces, men's and women's, the
// looks built from them, and each piece's photograph from the house's site.
//
//   node scripts/olde/import.mjs <handoff folder>
//
// The folder is the unzipped handoff (product-photo-manifest.json, look-data.json, photos/). Writes
// components/olde/catalog.json and public/kit/olde/photos/<photoId>.jpg, shrunk to 720 px wide. Only the originals
// are taken (choice -1), never the alternatives: those are the Quiet Wardrobe feature, still to come. Olde sells
// nothing; every piece links to its house (Marcos: "Is just to bookmark and then go to the respective sites").
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2];
if (!dir) { console.error("usage: node scripts/olde/import.mjs <handoff folder>"); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
const manifest = read("product-photo-manifest.json");
const lookData = read("look-data.json");

// the houses: where and when, a line each, and the grade from Marcos's shortlist
const HOUSES = {
  "Loro Piana": { id: "lp", place: "Quarona · 1924", grade: "S", line: "Cloth first: the rarest fibres, spun and woven by the house." },
  "Brunello Cucinelli": { id: "bc", place: "Solomeo · 1978", grade: "S", line: "Cashmere, made slowly in a restored Umbrian hamlet." },
  "Gran Sasso": { id: "gs", place: "Abruzzo · 1952", grade: "A", line: "A family knitwear house; merino worth wearing every day." },
  "Sunspel": { id: "su", place: "Nottingham · 1860", grade: "A", line: "The plain T-shirt and polo, made properly since Victoria." },
  "Polo Ralph Lauren": { id: "rl", place: "New York · 1967", grade: "B+", line: "The look of old money, drawn by an outsider who wanted in." },
  "Massimo Dutti": { id: "md", place: "Barcelona · 1985", grade: "B", line: "Pure fibres at high-street prices, if you read the label." },
  "Clarks": { id: "cl", place: "Street, Somerset · 1825", grade: "", line: "Loafers and desert boots, made for walking." },
};

// the shop's shelves, from the handoff's categories
const SHELF = {
  "Knitwear": "Knitwear",
  "Shirts & blouses": "Shirts", "Polo shirts": "Shirts", "T-shirts & tops": "Shirts",
  "Blazers & suits": "Tailoring",
  "Coats & jackets": "Outerwear",
  "Trousers": "Trousers", "Jeans": "Trousers", "Shorts": "Trousers",
  "Dresses & jumpsuits": "Dresses & skirts", "Skirts": "Dresses & skirts",
  "Shoes": "Shoes & bags", "Bags": "Shoes & bags", "Accessories": "Shoes & bags",
};
const shelf = (c) => SHELF[c] ?? "Lounge & more";

// prices as the houses showed them, a snapshot: a number and its currency, a sale's list price when there was one
const RATE = { GBP: 1, USD: 0.79, EUR: 0.85, CAD: 0.58 };
function price(raw, cur) {
  if (typeof raw === "number") return { n: raw, cur };
  const s = String(raw ?? "");
  const m = s.match(/(\d[\d.,]*)/);
  if (!m) return { n: null, cur };
  const num = (t) => Number(/,\d{2}$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, ""));
  const list = s.match(/list\s*(\d[\d.,]*)/);
  return { n: num(m[1]), cur, list: list ? num(list[1]) : undefined };
}

const originals = manifest.products.filter((p) => p.choice === -1);
const editorial = Object.fromEntries(manifest.editorialLooks.map((e) => [e.lookId, e]));
const photos = new Map(); // photoFile -> output name

const pieces = originals.map((p) => {
  const h = HOUSES[p.brand];
  if (!h) throw new Error(`no house for ${p.brand}`);
  const pr = price(p.price, p.currency);
  if (p.photoFile) photos.set(p.photoFile, `${p.photoId}.jpg`);
  return {
    id: p.recordId,
    h: h.id,
    g: p.gender === "women" ? "w" : "m",
    shelf: shelf(p.category),
    kind: p.category,
    name: p.name,
    price: pr.n,
    cur: pr.cur,
    ...(pr.list ? { list: pr.list } : {}),
    gbp: pr.n == null ? null : Math.round(pr.n * (RATE[pr.cur] ?? 1)),
    fabric: p.composition || "",
    about: p.description || "",
    colour: p.color ? p.color[0].toUpperCase() + p.color.slice(1) : "",
    url: p.retailerUrl,
    photo: p.photoFile ? `${p.photoId}.jpg` : "",
    exact: p.photoMatchType === "exact-source" || p.photoMatchType === "source-linked",
  };
});

const known = new Set(pieces.map((p) => p.id));
const looks = lookData.looks.map((l) => {
  const e = editorial[l.id];
  if (e) photos.set(e.photoFile, `${e.photoId}.jpg`);
  return {
    id: l.id,
    g: l.gender === "women" ? "w" : "m",
    h: HOUSES[l.brand].id,
    title: l.title,
    occasion: l.occasion,
    line: l.description,
    pieces: l.slots.map((s) => s.recordId).filter((id) => known.has(id)),
    photo: e ? `${e.photoId}.jpg` : "",
  };
});

const houses = Object.entries(HOUSES)
  .filter(([name]) => pieces.some((p) => p.h === HOUSES[name].id))
  .map(([name, h]) => ({ id: h.id, name, place: h.place, grade: h.grade, line: h.line }));

const out = path.join(root, "public/kit/olde/photos");
fs.mkdirSync(out, { recursive: true });
let bytes = 0;
const ratio = new Map();
for (const [src, name] of photos) {
  const to = path.join(out, name);
  if (!fs.existsSync(to)) {
    await sharp(path.join(dir, src)).flatten({ background: "#ffffff" }).resize({ width: 720, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(to);
  }
  bytes += fs.statSync(to).size;
  const meta = await sharp(to).metadata();
  ratio.set(name, Math.round((meta.height / meta.width) * 100) / 100);
}
// each picture's shape (height over width): a square packshot is shown whole, a portrait fills its box
for (const p of pieces) p.r = ratio.get(p.photo) ?? 1.33;
for (const l of looks) l.r = ratio.get(l.photo) ?? 1.33;
fs.writeFileSync(
  path.join(root, "components/olde/catalog.json"),
  JSON.stringify({ date: manifest.researchDate, houses, pieces, looks }, null, 0) + "\n",
);
console.log(`${houses.length} houses, ${pieces.length} pieces, ${looks.length} looks, ${photos.size} photos (${(bytes / 1e6).toFixed(1)} MB)`);
