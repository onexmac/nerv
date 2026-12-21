// Olde's stock: the houses from Marcos's old-money shortlist (21 Dec), ranked by build quality, and sample pieces
// from each. Prices are indicative UK retail, compositions as the houses describe their cloth; none of it is live
// stock. Grades are Marcos's scale: S exceptional, A+ outstanding, A excellent, B+ good premium, B good mainstream.
import type { ClothKey } from "./palette";
/** What a piece is, for its sizes and for the looks. */
export type Kind =
  | "crew" | "rollneck" | "cardigan" | "polo" | "tee" | "shirt" | "blazer" | "coat" | "trousers" | "cords"
  | "loafers" | "tie" | "scarf";

export type Grade = "S" | "A+" | "A" | "B+" | "B";
export type Cat = "Knitwear" | "Shirts" | "Tailoring" | "Trousers" | "Shoes" | "Accessories";

export interface House { id: string; name: string; place: string; grade: Grade; line: string }
export interface Product {
  id: string; house: string; name: string; kind: Kind; cloth: ClothKey; cat: Cat; price: number;
  fabric: string; made: string; branding: string; note: string;
}
export interface Look { id: string; title: string; line: string; field: string; pieces: string[] }

export const GRADES: Record<Grade, string> = {
  S: "Exceptional luxury and craftsmanship",
  "A+": "Outstanding construction and finishing",
  A: "Excellent materials and construction",
  "B+": "Good premium quality",
  B: "Good mainstream quality",
};

export const HOUSES: House[] = [
  { id: "lp", name: "Loro Piana", place: "Quarona · 1924", grade: "S", line: "Cloth first: the rarest fibres, spun and woven by the house." },
  { id: "bc", name: "Brunello Cucinelli", place: "Solomeo · 1978", grade: "S", line: "Cashmere, made slowly in a restored Umbrian hamlet." },
  { id: "zg", name: "Zegna", place: "Trivero · 1910", grade: "S", line: "A wool mill that became a tailor, still weaving its own cloth." },
  { id: "dk", name: "Drake's", place: "London · 1977", grade: "A+", line: "Ties, shirts and knitwear, mostly made in England." },
  { id: "ai", name: "Anglo-Italian", place: "London", grade: "A+", line: "Soft tailoring and the trousers to go with it." },
  { id: "lf", name: "Luca Faloni", place: "London · made in Italy", grade: "A", line: "Italian cashmere and silk, sold without the mark-up of a shop floor." },
  { id: "gs", name: "Gran Sasso", place: "Abruzzo · 1952", grade: "A", line: "A family knitwear house; merino worth wearing every day." },
  { id: "su", name: "Sunspel", place: "Nottingham · 1860", grade: "A", line: "The plain T-shirt and polo, made properly since Victoria." },
  { id: "nl", name: "New & Lingwood", place: "Eton · 1865", grade: "A", line: "Jermyn Street shirts and the gentleman's eccentricities." },
  { id: "rl", name: "Ralph Lauren", place: "New York · 1967", grade: "B+", line: "The look of old money, drawn by an outsider who wanted in." },
  { id: "md", name: "Massimo Dutti", place: "Barcelona · 1985", grade: "B", line: "Pure fibres at high-street prices, if you read the label." },
];

const P = (
  id: string, house: string, name: string, kind: Kind, cloth: ClothKey, cat: Cat, price: number,
  fabric: string, made: string, branding: string, note: string,
): Product => ({ id, house, name, kind, cloth, cat, price, fabric, made, branding, note });

export const PRODUCTS: Product[] = [
  P("lp1", "lp", "Baby cashmere crewneck", "crew", "camel", "Knitwear", 1150, "100% baby cashmere", "Italy", "None outside", "The undercoat of young goats, finer than adult cashmere; spun by the house."),
  P("lp2", "lp", "Suede loafers", "loafers", "chocolate", "Shoes", 850, "Suede upper, leather lining, rubber sole", "Italy", "None outside", "Unlined-feeling and soft from the first wear."),
  P("lp3", "lp", "Cashmere overcoat", "coat", "navy", "Tailoring", 4200, "100% cashmere", "Italy", "None outside", "Double-breasted, half-lined, cut long enough to cover a jacket."),
  P("bc1", "bc", "Cable cashmere cardigan", "cardigan", "ecru", "Knitwear", 2350, "100% cashmere", "Italy", "None outside", "Hand-finished cables; the weight of a light jacket."),
  P("bc2", "bc", "Wool flannel trousers", "trousers", "grey", "Trousers", 790, "100% virgin wool flannel", "Italy", "None outside", "Single pleat, side adjusters, a soft brushed face."),
  P("bc3", "bc", "Oxford button-down", "shirt", "oxford", "Shirts", 530, "100% cotton oxford", "Italy", "None outside", "A washed, lived-in oxford with a soft roll to the collar."),
  P("zg1", "zg", "Cashmere polo knit", "polo", "olive", "Knitwear", 1050, "100% cashmere", "Italy", "Inside label only", "Traceable cashmere from Zegna's own sourcing programme."),
  P("zg2", "zg", "Wool travel blazer", "blazer", "navy", "Tailoring", 2300, "100% wool, the house's own cloth", "Italy", "Inside label only", "Woven in the family mill; holds its shape in a suitcase."),
  P("dk1", "dk", "Oxford button-down", "shirt", "oxford", "Shirts", 165, "100% cotton oxford", "England", "None outside", "Made in Somerset; the collar is unlined so it rolls."),
  P("dk2", "dk", "Lambswool crewneck", "crew", "bottle", "Knitwear", 225, "100% lambswool", "Scotland", "None outside", "Knitted in the Borders; gets better with ten winters."),
  P("dk3", "dk", "Repp silk tie", "tie", "navy", "Accessories", 150, "100% silk repp", "England", "None outside", "Hand-rolled and untipped, made in the house's London workshop."),
  P("ai1", "ai", "Corduroy trousers", "cords", "chocolate", "Trousers", 250, "100% cotton corduroy", "Italy", "None outside", "High rise, wide wale, a single forward pleat."),
  P("ai2", "ai", "Unstructured hopsack jacket", "blazer", "charcoal", "Tailoring", 1100, "100% wool hopsack", "Italy", "None outside", "No canvas, no padding: a cardigan cut as a jacket."),
  P("lf1", "lf", "Cashmere rollneck", "rollneck", "charcoal", "Knitwear", 395, "100% Mongolian cashmere", "Italy", "None outside", "Long-fibre cashmere, knitted in Lombardy."),
  P("lf2", "lf", "Silk-cotton polo knit", "polo", "navy", "Knitwear", 245, "70% cotton, 30% silk", "Italy", "None outside", "A cool, dry hand with a slight sheen from the silk."),
  P("gs1", "gs", "Merino rollneck", "rollneck", "camel", "Knitwear", 190, "100% extra-fine merino", "Italy", "Inside label only", "Fine gauge, so it sits under a jacket without bulk."),
  P("gs2", "gs", "Wool-cashmere cardigan", "cardigan", "grey", "Knitwear", 320, "90% wool, 10% cashmere", "Italy", "Inside label only", "Five buttons, patch pockets, a weekend coat for indoors."),
  P("su1", "su", "Riviera polo", "polo", "white", "Knitwear", 125, "100% cotton mesh", "England", "Small tab on the hem", "The polo Bond wore; cool cellular cotton."),
  P("su2", "su", "Sea Island cotton T-shirt", "tee", "ecru", "Shirts", 95, "100% Sea Island cotton", "England", "Small tab on the hem", "Among the longest cotton fibres grown; smooth as silk."),
  P("nl1", "nl", "Jermyn Street poplin shirt", "shirt", "white", "Shirts", 165, "100% cotton poplin, two-fold", "England", "None outside", "A full cut-away collar and mother-of-pearl buttons."),
  P("nl2", "nl", "Cashmere scarf", "scarf", "burgundy", "Accessories", 195, "100% cashmere", "Scotland", "None outside", "Woven, not knitted, with a hand-twisted fringe."),
  P("rl1", "rl", "Cable cashmere jumper", "crew", "navy", "Knitwear", 399, "100% cashmere", "Imported", "Small embroidered pony", "The Polo cable, in cashmere; the pony is small but there."),
  P("rl2", "rl", "Oxford button-down", "shirt", "white", "Shirts", 125, "100% cotton oxford", "Imported", "Small embroidered pony", "The archetype; the most copied shirt in America."),
  P("md1", "md", "Merino polo knit", "polo", "black", "Knitwear", 70, "100% merino wool", "Imported", "None outside", "Pure merino at this price is the best value on the rail."),
  P("md2", "md", "Oxford shirt", "shirt", "oxford", "Shirts", 60, "100% cotton oxford", "Imported", "None outside", "Plain and pure; the collar is fused, so it won't roll."),
  P("md3", "md", "Wool-blend blazer", "blazer", "taupe", "Tailoring", 229, "80% wool, 20% polyester (lining polyester)", "Imported", "None outside", "'Wool blend' with no percentage on the page: here, a fifth is polyester."),
  P("md4", "md", "Mercerised cotton T-shirt", "tee", "navy", "Shirts", 30, "100% mercerised cotton", "Imported", "None outside", "Mercerising gives cotton a sheen and keeps its colour."),
];

export const LOOKS: Look[] = [
  { id: "country", title: "Sunday in the country", line: "Wool, oxford and cord, all of it older than you think.", field: "sage", pieces: ["dk2", "dk1", "ai1", "lp2"] },
  { id: "office", title: "The quiet office", line: "Navy, white, a stripe, and nothing anyone could name.", field: "mist", pieces: ["zg2", "nl1", "dk3", "bc2"] },
  { id: "lunch", title: "A long lunch", line: "Camel against navy, the oldest trick there is.", field: "sand", pieces: ["lp3", "gs1", "bc2", "lp2"] },
  { id: "clever", title: "The £500 edit", line: "Pure fibres from the high street to Abruzzo.", field: "blush", pieces: ["md2", "gs1", "ai1"] },
];

export const CATS: Cat[] = ["Knitwear", "Shirts", "Tailoring", "Trousers", "Shoes", "Accessories"];

export const product = (id: string) => PRODUCTS.find((p) => p.id === id)!;
export const house = (id: string) => HOUSES.find((h) => h.id === id)!;
export const sizesOf = (p: Product): string[] =>
  p.cat === "Shoes" ? ["7", "8", "9", "10", "11"]
  : p.cat === "Accessories" ? ["One size"]
  : p.cat === "Trousers" ? ["30", "32", "34", "36"]
  : p.cat === "Tailoring" ? ["38", "40", "42", "44"]
  : p.cat === "Shirts" && p.kind === "shirt" ? ["15", "15.5", "16", "16.5"]
  : ["S", "M", "L", "XL"];
export const money = (n: number) => "£" + n.toLocaleString("en-GB");
