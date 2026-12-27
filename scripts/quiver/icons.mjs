// Makes components/quiver/library.json out of Quiver's own SVGs, so they can sit together in one page.
//   node scripts/quiver/icons.mjs <raw.json>      raw.json: [{ name, icons: [{ name, svg }] }]
// Each icon's ids get a prefix of their own (every file says "tap", "flood", "art"), black ink becomes the page's ink,
// and the square that starts an icon's animation grows from the 24 px drawing to its whole 51 px tile.
import fs from "node:fs";

const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const TILE = 51, PAD = (TILE - 24) / 2;
const own = (svg, p) => {
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const e = id.replace(/[-]/g, "\\-");
    svg = svg
      .replace(new RegExp(`\\bid="${e}"`, "g"), `id="${p}${id}"`)
      .replace(new RegExp(`href="#${e}"`, "g"), `href="#${p}${id}"`)
      .replace(new RegExp(`url\\(#${e}\\)`, "g"), `url(#${p}${id})`)
      // an event's name can't hold a dash unescaped, so the ones that start an animation go without
      .replace(new RegExp(`begin="${e}\\.`, "g"), `begin="${p}${id}.`);
  }
  // SMIL reads "a-b.click" as a sum in some browsers: no dashes in the ids that start one
  for (const id of new Set([...svg.matchAll(/begin="([^".]+)\./g)].map((m) => m[1]))) {
    if (id.includes("-")) svg = svg.replaceAll(id, id.replaceAll("-", "_"));
  }
  return svg
    .replace(/<title>.*?<\/title>/g, "")
    // typography-aa was saved as a sheet of five; the other four are in the set already, so its tile shows the first
    .replace('viewBox="0 0 120 24"', 'viewBox="0 0 24 24"')
    // ink is ink however it was written (#000, #000000, black), but in a mask black means "cut here"
    .split(/(<mask\b[\s\S]*?<\/mask>)/).map((t, i) => (i % 2 ? t : t.replace(/#000000\b|#000\b|(?<=[":])black(?=[";])/g, "currentColor"))).join("")
    .replace(/<rect\b[^>]*pointer-events="all"[^>]*\/>/g, (r) =>
      r.replace(/ (x|y|width|height)="[^"]*"/g, "").replace("<rect", `<rect x="${-PAD}" y="${-PAD}" width="${TILE}" height="${TILE}"`))
    .replace(/>\s+</g, "><");
};
const out = raw.map((s, i) => ({ ...s, icons: s.icons.map((c, j) => ({ name: c.name, svg: own(c.svg, `q${i}_${j}_`) })) }));
fs.writeFileSync(new URL("../../components/quiver/library.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
