// Olde's catalogue, from Marcos's Quiet Wardrobe research: the houses' own pieces, men's and women's, the looks built
// from them, and each piece's photograph from the house's site.
//
//   node scripts/olde/import.mjs <package folder>
//
// The folder holds the research package as its site serves it (quiet-wardrobe-assets): products.json, catalog.json (its
// lookbook), photo-manifest.json and photos/<photoId>.jpg, the hosted ones and those fetched from the houses' own image
// links. Writes components/olde/catalog.json and public/kit/olde/photos/<photoId>.jpg, shrunk to 720 px wide; a photo
// already there is kept. Since 22 Dec (the value package) Olde takes the main products and the alternatives the research
// found for them, each under its real maker, and keeps a piece it had before only while its price is at most twice the
// research's ceiling for its kind (Marcos: "Remove all that are waaay to expensive and add all the ones quiet added").
// A piece without a photograph at least 500 px wide is left out: a grey box is no way to shop. Olde sells nothing; every
// piece links to its house (Marcos: "Is just to bookmark and then go to the respective sites").
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2];
if (!dir) { console.error("usage: node scripts/olde/import.mjs <package folder>"); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
const pack = read("products.json");
const products = pack.products;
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
  // the makers of the research's alternatives (22 Dec)
  "State Cashmere": { id: "sc", place: "San Francisco", grade: "", line: "Plain cashmere, sold direct." },
  "Hope & Henry": { id: "hh", place: "Washington, D.C.", grade: "", line: "Organic cotton classics, made fairly." },
  "NAADAM": { id: "na", place: "New York · 2013", grade: "", line: "Mongolian cashmere, bought from the herders." },
  "Levi's": { id: "lv", place: "San Francisco · 1853", grade: "", line: "The 501, and the blue jean itself." },
  "Amazon Essentials": { id: "ae", place: "Seattle · 2017", grade: "", line: "Amazon's own basics, plain and cheap." },
  "Gap": { id: "gp", place: "San Francisco · 1969", grade: "", line: "American basics: khakis, poplin, denim." },
  "Banana Republic": { id: "br", place: "San Francisco · 1978", grade: "", line: "Gap's grown-up line: wool, silk, tailoring." },
  "Lands' End": { id: "le", place: "Dodgeville, Wisconsin · 1963", grade: "", line: "Midwestern polos and oxfords, built to last." },
  "Brooks Brothers": { id: "bb", place: "New York · 1818", grade: "", line: "America's oldest clothier." },
  "Hanes": { id: "hn", place: "Winston-Salem · 1901", grade: "", line: "American cotton basics; the Beefy-T." },
  "Lee": { id: "ld", place: "Salina, Kansas · 1889", grade: "", line: "American denim since the workwear days." },
  "Haggar": { id: "hg", place: "Dallas · 1926", grade: "", line: "Texas trousers: chinos and cords." },
  "Madewell": { id: "mw", place: "New York · 1937", grade: "", line: "Denim and easy American basics." },
  "Alfani": { id: "al", place: "New York", grade: "", line: "Macy's own label." },
  "Aran Crafts": { id: "ac", place: "Ireland", grade: "", line: "Irish knitwear in the Aran tradition." },
  "Merino.tech": { id: "mt", place: "Online", grade: "", line: "Merino basics, sold on Amazon." },
  "Arach&Cloz": { id: "ax", place: "Online", grade: "", line: "Merino knits, sold on Amazon." },
  "Cottonique": { id: "cq", place: "Online", grade: "", line: "Organic cotton without dyes or elastic." },
  "Ash & Erie": { id: "ah", place: "Online", grade: "", line: "Clothes cut for shorter men." },
  "Runyon": { id: "ry", place: "USA", grade: "", line: "French terry, made in America." },
};
const NAMES = Object.keys(HOUSES);
// the houses' own sites: an alternative sold there is the house's
const SITE = {
  "quince.com": "Quince", "llbean.com": "L.L.Bean", "global.llbean.com": "L.L.Bean", "uniqlo.com": "UNIQLO",
  "charlestyrwhitt.com": "Charles Tyrwhitt", "shop.mango.com": "Mango", "crewclothing.co.uk": "Crew Clothing", "cos.com": "COS",
  "arket.com": "ARKET", "everlane.com": "Everlane", "woolovers.us": "WoolOvers", "marksandspencer.com": "M&S Autograph",
  "hobbs.com": "Hobbs", "jigsaw-online.com": "Jigsaw", "bananarepublic.gap.com": "Banana Republic", "lilysilk.com": "LILYSILK",
  "clarks.com": "Clarks", "massimodutti.com": "Massimo Dutti", "statecashmere.com": "State Cashmere",
  "hopeandhenry.com": "Hope & Henry", "levi.com": "Levi's", "gap.com": "Gap", "hanes.com": "Hanes", "cottonique.com": "Cottonique",
  "runyon.co": "Runyon",
};
// who made a piece: the research files an alternative found elsewhere (Amazon, Macy's) under the house it stands in for,
// so the maker comes from the shop, then from the name
function maker(p) {
  if (p.choice === -1 || p.brand !== p.referenceBrand) return p.brand;
  const site = SITE[new URL(p.retailerUrl).hostname.replace(/^www\./, "")];
  if (site) return site;
  const named = NAMES.filter((n) => p.name.toLowerCase().startsWith(n.toLowerCase())).sort((a, b) => b.length - a.length)[0];
  if (!named) throw new Error(`no maker for ${p.productId}: ${p.name}`);
  return named;
}
// a name without its maker in front, or the shop's note at its end
function plain(name, by) {
  let n = name.replace(/\s+—\s+maker direct$/i, "");
  if (n.toLowerCase().startsWith(by.toLowerCase() + " ")) n = n.slice(by.length + 1);
  return cap(n);
}
const pid = (p) => (p.choice === -1 ? p.recordId : p.productId.replace("::", "-"));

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
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : ""; }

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

// pieces whose photograph doesn't show them, or not as a shop should: a cloth swatch, a crop of a collar, a box's
// artwork, a pair of trousers on a carpet
const UNSEEN = new Set([
  "expanded-067dee950fa871ba", "expanded-7445fec070e124f4",
  "f0420a1c4b14ebad-alt-0", "1c50f1d6646bbe50-alt-1", "6323255eae1b11e3-alt-0", "e662a1e9c60f9640-alt-0", "69fbceecbba73726-alt-0",
]);

const pieces = [];
const dropped = {};
const seenAt = new Set(); // one piece once: the research can name the same one for several houses
for (const p of products) {
  const at = `${p.gender}|${p.retailerUrl}`;
  if (seenAt.has(at)) continue;
  seenAt.add(at);
  const by = maker(p);
  const h = HOUSES[by];
  if (!h) throw new Error(`no house for ${by}`);
  const pic = UNSEEN.has(pid(p)) ? null : await photo(p.photoId);
  if (!pic) { dropped[by] = (dropped[by] ?? 0) + 1; continue; }
  const pr = price(p.price, p.currency);
  pieces.push({
    id: pid(p),
    h: h.id,
    g: p.gender === "women" ? "w" : "m",
    shelf: shelf(p.category),
    kind: p.category,
    name: plain(p.name, by),
    price: pr.n,
    cur: pr.cur,
    ...(pr.list ? { list: pr.list } : {}),
    gbp: pr.n == null ? null : Math.round(pr.n * (RATE[pr.cur] ?? 1)),
    fabric: p.composition || "",
    about: p.description || "",
    colour: cap(p.colors?.length === 1 ? p.colors[0] : before[pid(p)]?.colour ?? ""),
    url: p.retailerUrl,
    photo: pic,
    exact: /exact|source-linked|retailer-product/.test(p.photoMatchType),
  });
}

// what Olde had that the research no longer lists: kept while its price is at most twice the research's ceiling for its
// kind (in US dollars, at the research's own fixed rates); the rest goes, and so does one with no price
const CEILING = { ...Object.fromEntries(products.map((p) => [p.category, p.categoryCeilingUsd])), "Blazers & suits": 200, Swimwear: 125, Bags: 200 };
const USD = pack.budgetPolicy.budgetExchangeFactorsNotLive;
const listed = new Set(pieces.map((p) => p.id));
const cut = {};
for (const p of Object.values(before)) {
  if (listed.has(p.id)) continue;
  const usd = p.price == null ? Infinity : p.price * (USD[p.cur] ?? 1);
  if (usd > 2 * (CEILING[p.kind] ?? 200)) { const n = Object.keys(HOUSES).find((k) => HOUSES[k].id === p.h); cut[n] = (cut[n] ?? 0) + 1; continue; }
  await photo(p.photo.replace(/\.jpg$/, ""));
  pieces.push(p);
}

// the looks: the research's lookbook, and the ones Olde had that still have their house; a slot takes the research's
// pick for it (an alternative) when Olde has it, else the house's own piece. A look needs two of its pieces in Olde.
const known = new Set(pieces.map((p) => p.id));
const housed = new Set(pieces.map((p) => p.h));
const beforeLooks = fs.existsSync(catalogFile) ? JSON.parse(fs.readFileSync(catalogFile, "utf8")).looks : [];
const was = Object.fromEntries(beforeLooks.map((l) => [l.id, l]));
const looks = [];
for (const l of lookbook.looks) {
  const pic = was[l.id]?.photo ? await photo(was[l.id].photo.replace(/\.jpg$/, "")) : null;
  const slot = (s) => [s.defaultChoice > 0 ? `${s.recordId}-alt-${s.defaultChoice}` : null, s.recordId].find((id) => id && known.has(id));
  const ps = l.slots.map(slot).filter(Boolean);
  if (ps.length < 2) continue;
  looks.push({
    id: l.id,
    g: l.gender === "women" ? "w" : "m",
    h: HOUSES[l.brand]?.id ?? "",
    title: l.title,
    occasion: l.occasion,
    line: l.description,
    pieces: ps,
    photo: pic ?? "",
  });
}
const taken = new Set(lookbook.looks.map((l) => l.id));
for (const l of beforeLooks) {
  if (taken.has(l.id) || !housed.has(l.h)) continue;
  const ps = l.pieces.filter((id) => known.has(id));
  if (ps.length < 2) continue;
  if (l.photo) await photo(l.photo.replace(/\.jpg$/, ""));
  looks.push({ ...l, pieces: ps });
}

// the Houses page: the graded houses in their order, then the rest by how many pieces they bring
const count = (id) => pieces.filter((p) => p.h === id).length;
const houses = Object.entries(HOUSES)
  .filter(([, h]) => count(h.id))
  .map(([name, h], i) => ({ id: h.id, name, place: h.place, grade: h.grade, line: h.line, i }))
  .sort((a, b) => (!!b.grade - !!a.grade) || (a.grade ? a.i - b.i : count(b.id) - count(a.id) || a.i - b.i))
  .map(({ i, ...h }) => h);

// each picture's shape (height over width): a square packshot is shown whole, a portrait fills its box
for (const p of pieces) p.r = ratio.get(p.photo) ?? 1.33;
for (const l of looks) l.r = ratio.get(l.photo) ?? 1.33;
fs.writeFileSync(
  catalogFile,
  JSON.stringify({ date: manifest.researchDate, houses, pieces, looks }, null, 0) + "\n",
);
const used = new Set([...pieces.map((p) => p.photo), ...looks.map((l) => l.photo)].filter(Boolean));
const bytes = [...used].reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log(`${houses.length} houses, ${pieces.length} pieces, ${looks.length} looks, ${used.size} photos (${(bytes / 1e6).toFixed(1)} MB); left out for want of a photo: ${JSON.stringify(dropped)}; cut for price: ${JSON.stringify(cut)}`);
