// Olde's catalogue, from Marcos's Quiet Wardrobe research: the houses' own pieces, men's and women's, the looks built
// from them, and each piece's photograph from the house's site.
//
//   node scripts/olde/import.mjs <package folder>
//
// The folder holds the research package as its site serves it (22 Dec: quiet-wardrobe-assets): products.json,
// catalog.json (its lookbook), photo-manifest.json (the editorial look photos) and photos/<photoId>.jpg, the hosted ones
// and those fetched from the houses' own image links. Writes components/olde/catalog.json and
// public/kit/olde/photos/<photoId>.jpg, shrunk to 720 px wide; a photo already there is kept. Only the main products are
// taken (choice -1), never the alternatives: those are the Quiet Wardrobe feature, still to come. A piece without a
// photograph at least 500 px wide is left out: a grey box is no way to shop. Olde sells nothing; every piece links to
// its house (Marcos: "Is just to bookmark and then go to the respective sites").
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2];
if (!dir) { console.error("usage: node scripts/olde/import.mjs <package folder>"); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
const products = read("products.json").products;
const lookbook = read("catalog.json").lookbook;
const manifest = read("photo-manifest.json");

// the houses: where and when, a line each, and the grade from Marcos's shortlist (the ones added on 22 Dec carry none
// yet: the grade is his). The order is the Houses page's.
const HOUSES = {
  "Loro Piana": { id: "lp", place: "Quarona · 1924", grade: "S", line: "Cloth first: the rarest fibres, spun and woven by the house." },
  "Brunello Cucinelli": { id: "bc", place: "Solomeo · 1978", grade: "S", line: "Cashmere, made slowly in a restored Umbrian hamlet." },
  "Gran Sasso": { id: "gs", place: "Abruzzo · 1952", grade: "A", line: "A family knitwear house; merino worth wearing every day." },
  "Sunspel": { id: "su", place: "Nottingham · 1860", grade: "A", line: "The plain T-shirt and polo, made properly since Victoria." },
  "Polo Ralph Lauren": { id: "rl", place: "New York · 1967", grade: "B+", line: "The look of old money, drawn by an outsider who wanted in." },
  "Massimo Dutti": { id: "md", place: "Barcelona · 1985", grade: "B", line: "Pure fibres at high-street prices, if you read the label." },
  "Charles Tyrwhitt": { id: "ct", place: "London · 1986", grade: "", line: "Jermyn Street shirts, sold by the collar size." },
  "Hobbs": { id: "hb", place: "London · 1981", grade: "", line: "London tailoring and knitwear for women." },
  "Jigsaw": { id: "jg", place: "London · 1970", grade: "", line: "British wardrobe staples, quietly cut." },
  "Crew Clothing": { id: "cc", place: "London · 1993", grade: "", line: "Coastal British casualwear: knits, shirts and chinos." },
  "M&S Autograph": { id: "ms", place: "London · 2000", grade: "", line: "Marks & Spencer's best line: pure fibres for less." },
  "L.L.Bean": { id: "lb", place: "Freeport, Maine · 1912", grade: "", line: "Maine outdoor clothing, built to be used and mended." },
  "Quince": { id: "qu", place: "San Francisco · 2018", grade: "", line: "Cashmere, silk and linen, sold direct for less." },
  "COS": { id: "co", place: "London · 2007", grade: "", line: "Plain modern shapes in good fabrics." },
  "ARKET": { id: "ar", place: "Stockholm · 2017", grade: "", line: "Nordic basics, kept like a general store's." },
  "Everlane": { id: "ev", place: "San Francisco · 2010", grade: "", line: "Basics with their factories and costs on show." },
  "UNIQLO": { id: "uq", place: "Hiroshima · 1984", grade: "", line: "Engineered basics at the price of a lunch." },
  "Mango": { id: "mg", place: "Barcelona · 1984", grade: "", line: "Barcelona's high street, at its plainest." },
  "WoolOvers": { id: "wo", place: "Britain", grade: "", line: "Wool and cashmere knitwear, sold direct." },
  "LILYSILK": { id: "ls", place: "Online", grade: "", line: "Mulberry silk, sold direct." },
  "Clarks": { id: "cl", place: "Street, Somerset · 1825", grade: "", line: "Loafers and desert boots, made for walking." },
};

// the shop's shelves, from the research's categories
const SHELF = {
  "Knitwear": "Knitwear",
  "Shirts & blouses": "Shirts", "Polo shirts": "Shirts", "Polos": "Shirts", "T-shirts & tops": "Shirts", "T-shirts": "Shirts",
  "Blazers & suits": "Tailoring", "Blazers": "Tailoring",
  "Coats & jackets": "Outerwear",
  "Trousers": "Trousers", "Jeans": "Trousers", "Denim": "Trousers", "Trousers & jeans": "Trousers", "Shorts": "Trousers",
  "Dresses & jumpsuits": "Dresses & skirts", "Dresses": "Dresses & skirts", "Skirts": "Dresses & skirts",
  "Shoes": "Shoes & bags", "Bags": "Shoes & bags", "Accessories": "Shoes & bags",
};
const shelf = (c) => SHELF[c] ?? "Lounge & more";
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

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

const out = path.join(root, "public/kit/olde/photos");
fs.mkdirSync(out, { recursive: true });
const ratio = new Map(); // photo name -> height over width
// a photo in the portal already, or one the package brings that is wide enough; null when there is none
async function photo(id) {
  if (!id) return null;
  const name = `${id}.jpg`, to = path.join(out, name), from = path.join(dir, "photos", name);
  if (!fs.existsSync(to)) {
    if (!fs.existsSync(from)) return null;
    const meta = await sharp(from).metadata();
    if (!meta.width || meta.width < 500) return null;
    await sharp(from).flatten({ background: "#ffffff" }).resize({ width: 720, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(to);
  }
  const meta = await sharp(to).metadata();
  ratio.set(name, Math.round((meta.height / meta.width) * 100) / 100);
  return name;
}

// colours the first handoff named (21 Dec) and this package no longer carries
const catalogFile = path.join(root, "components/olde/catalog.json");
const before = fs.existsSync(catalogFile) ? Object.fromEntries(JSON.parse(fs.readFileSync(catalogFile, "utf8")).pieces.map((p) => [p.id, p])) : {};

// pieces whose photograph doesn't show them: a cloth swatch, a crop of a collar
const UNSEEN = new Set(["expanded-067dee950fa871ba", "expanded-7445fec070e124f4"]);

const pieces = [];
const dropped = {};
for (const p of products.filter((x) => x.choice === -1)) {
  const h = HOUSES[p.brand];
  if (!h) throw new Error(`no house for ${p.brand}`);
  const pic = UNSEEN.has(p.recordId) ? null : await photo(p.photoId);
  if (!pic) { dropped[p.brand] = (dropped[p.brand] ?? 0) + 1; continue; }
  const pr = price(p.price, p.currency);
  pieces.push({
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
    colour: cap(p.colors?.length === 1 ? p.colors[0] : before[p.recordId]?.colour ?? ""),
    url: p.retailerUrl,
    photo: pic,
    exact: /exact|source-linked|retailer-product/.test(p.photoMatchType),
  });
}

const known = new Set(pieces.map((p) => p.id));
const editorial = Object.fromEntries(manifest.editorialLookPhotos.map((e) => [e.lookId, e]));
const looks = [];
for (const l of lookbook.looks) {
  const e = editorial[l.id];
  const pic = e ? await photo(e.photoId) : null;
  looks.push({
    id: l.id,
    g: l.gender === "women" ? "w" : "m",
    h: HOUSES[l.brand].id,
    title: l.title,
    occasion: l.occasion,
    line: l.description,
    pieces: l.slots.map((s) => s.recordId).filter((id) => known.has(id)),
    photo: pic ?? "",
  });
}

const houses = Object.entries(HOUSES)
  .filter(([name]) => pieces.some((p) => p.h === HOUSES[name].id))
  .map(([name, h]) => ({ id: h.id, name, place: h.place, grade: h.grade, line: h.line }));

// each picture's shape (height over width): a square packshot is shown whole, a portrait fills its box
for (const p of pieces) p.r = ratio.get(p.photo) ?? 1.33;
for (const l of looks) l.r = ratio.get(l.photo) ?? 1.33;
fs.writeFileSync(
  catalogFile,
  JSON.stringify({ date: manifest.researchDate, houses, pieces, looks }, null, 0) + "\n",
);
const used = new Set([...pieces.map((p) => p.photo), ...looks.map((l) => l.photo)].filter(Boolean));
const bytes = [...used].reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log(`${houses.length} houses, ${pieces.length} pieces, ${looks.length} looks, ${used.size} photos (${(bytes / 1e6).toFixed(1)} MB); left out for want of a photo: ${JSON.stringify(dropped)}`);
