// Etiquetas AD is a plain page (app/(bombillo)/ad/bombillo/bombillo.html), not React. The file is the lab, eva01: it
// has the bench tools (between the "bench" marks) and shows no version. This makes the app out of it.

/** The live page: no bench tools, its version, and what a phone needs to install it. */
export function livePage(html, version) {
  const base = "/ad/bombillo";
  return stamp(html.replace(/\/\* bench \*\/[^]*?\/\* \/bench \*\/\n?/g, ""), version)
    .replace(/<meta name="claude:search"[^>]*>\n?/, "")
    .replace("</title>", `</title>\n<link rel="manifest" href="${base}/manifest.webmanifest">\n<link rel="apple-touch-icon" href="${base}/icon-180.png">\n<link rel="icon" href="${base}/icon-192.png">`);
}

/** The app as an artifact: the same page with the lab's speed switch, and the list of changes in it (it can't fetch). */
export function artifactPage(html, version, changelog) {
  const text = JSON.stringify(changelog.slice(changelog.search(/^## /m))).replace(/</g, "\\u003c").replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  return stamp(html, version).replace("</title>", () => `</title>\n<script>window.CAMBIOS=${text};</script>`);
}

function stamp(html, version) {
  return html.replace('<html lang="es">', `<html lang="es" data-version="${version}">`);
}
