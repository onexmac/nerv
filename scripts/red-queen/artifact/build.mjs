// Red Queen as a Claude artifact, from this repo's own files: node scripts/red-queen/artifact/build.mjs <out> [app|eva01|eva02]
// Copies public/kit/red-queen into <out>. The app build carries its version on <html data-version> and the changelog
// in the page (window.RQ_CHANGELOG, escaped to plain ASCII), as /kit/red-queen does through route.ts and its
// changelog page. A lab has no version of its own (docs/changelog.md), but the settings card in the menu is a piece of
// the app, and there the version and the list are the app's (the exception the doc names, as Cube OS's menu): so a lab
// carries them too. A lab may open on the puzzle being tried, its own start, which never leaves it:
// build.mjs <out> eva01 <puzzle number, from 1>.
import fs from "node:fs";
import path from "node:path";

const [out, kind = "app", start] = process.argv.slice(2);
if (!out) throw new Error("usage: build.mjs <out> [app|eva01|eva02]");
const src = "public/kit/red-queen", dir = "app/(red-queen)/kit/red-queen";
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true });
let html = fs.readFileSync(path.join(src, "index.html"), "utf8");
{
  const log = fs.readFileSync(path.join(dir, "CHANGELOG.md"), "utf8");
  const version = (/^## (\d+\.\d+\.\d+) ·/m.exec(log) || [])[1] || "";
  const ascii = JSON.stringify(log).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")).replace(/<\//g, "<\\/");
  html = html
    .replace('<html lang="en">', `<html lang="en" data-version="${version}">`)
    .replace("<head>", `<head><script>window.RQ_CHANGELOG=${ascii}</script>`);
}
if (kind !== "app") {
  html = html.replace("<title>Red Queen</title>", `<title>Red Queen · ${kind}</title>`);
  html = html.replace('<html lang="en"', '<html lang="en" data-lab');
  if (start) html = html.replace("<head>", `<head><script>window.RQ_START=${(+start - 1) | 0}</script>`);
  // eva01's bench (21 Dec): every set through Grandmaster open (game.js openTo)
  if (kind === "eva01") html = html.replace("<head>", `<head><script>window.RQ_OPEN='Grandmaster'</script>`);
  // its Cheat and Auto keys, which magi0s never shows (style.css)
  if (kind === "eva01") html = html.replace('<html lang="en"', '<html lang="en" data-bench');
  // the board in eva05's look (Marcos, 27 Dec: "Let's take it to eva01"), which the app does not have yet (scene3d.src.js, DUSK)
  if (kind === "eva01") html = html.replace("<head>", "<head><script>window.RQ_LOOK=1</script>");
  // and its toast for a new version, which an artifact has no way to find (update.js)
  if (kind === "eva01") html = html.replace("<head>", `<head><script>window.RQ_NEWER='bench'</script>`);
}
fs.writeFileSync(path.join(out, "index.html"), html);
// eva00 (21 Dec) is the board live: its tray is cut in the scene, so the tray's renders stay home (and the artifact
// under the host's file count)
// every build, since the board is live everywhere (26 Dec): an artifact holds 512 files, and the seventy songs are 214 of them.
// So do the old trays' woods, which only the Blender renders used
fs.rmSync(path.join(out, "relit"), { recursive: true, force: true });
for (const f of fs.readdirSync(path.join(out, "tex"))) if (/^(cherry_veneer|rosewood_veneer1|teak_veneer)-/.test(f)) fs.rmSync(path.join(out, "tex", f));
{
  const all = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  const mb = all.reduce((n, f) => n + fs.statSync(path.join(f.parentPath ?? f.path, f.name)).size, 0) / 2 ** 20;
  console.log(`${all.length} files of 512, ${mb.toFixed(0)} MiB of 256`);
  if (all.length > 512 || mb > 256) throw new Error("more than one artifact may hold");
}
// eva05 (21 Dec) is the board alone, to turn round: its own page over the game's files, the scene in its studio mode
// eva04 (25 Dec) is the board as it stands, to turn round too, without eva05's loading screen. Before, it opened on one
// puzzle's diagram (RQ_COVER), and before that it tried the frame in maple (RQ_FRAME='light')
if (kind === "eva04" || kind === "eva05") for (const f of fs.readdirSync(`scripts/red-queen/${kind}`)) fs.cpSync(path.join(`scripts/red-queen/${kind}`, f), path.join(out, f), { recursive: true });
// eva05 opens on the board to turn round (Marcos, 26 Dec: "Eva05 so I can play with it"): eva04's page, the same bench, without
// the loading screen. The song player it opened on (25 Dec) is still in it, at player.html. Its own board page, eva05/index.html, stays
// as it is: magi0s serves it, unlisted, at /kit/eva05
if (kind === "eva05") fs.writeFileSync(path.join(out, "index.html"), fs.readFileSync("scripts/red-queen/eva04/index.html", "utf8").replaceAll("Red Queen · eva04", "Red Queen · eva05"));
// eva02 (19 Dec) is not the game but its puzzle maker on the tall tray: the game's files under it, its own page, script,
// tray and the sprites the game does not have yet over them (scripts/red-queen/eva02; prep.py cuts the renders)
if (kind === "eva02") {
  const lab = "scripts/red-queen/eva02";
  for (const f of fs.readdirSync(lab)) if (!/\.(py|md)$/.test(f)) fs.cpSync(path.join(lab, f), path.join(out, f), { recursive: true });
}
console.log(`${kind} → ${out}`);
