// TOASTD's eva01, the workshop: the game with its bench, its art riding in the page. Its play log goes to the artifact's
// own database, a document for every couple of hundred records; opened anywhere else, there is none and nothing is kept.
import { mountToastd, type Art } from "../../../lib/toastd/game";
import type { Leg } from "../../../lib/toastd/route";
import type { Save } from "../../../lib/toastd/telemetry";
type Db = { doc(path: string): { set(data: object): Promise<void> } };
declare global { interface Window { TD_BUILD: string; TD_STILL: string; TD_ROUTE: Leg[][]; claude?: { use(name: string): Promise<unknown> }; toastd?: Awaited<ReturnType<typeof mountToastd>> } }
// the page stands before its art is there: that comes last in the file, as plain text, and is read once the page has been painted
const art = new Promise<Art>((done) => {
  const read = () => requestAnimationFrame(() => setTimeout(() => { const { atlas, img } = JSON.parse(document.getElementById("tdArt")!.textContent!) as { atlas: Art["atlas"]; img: Record<string, string> }; done({ atlas, url: (n) => img[n] }); }));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", read, { once: true }); else read();
});
const store = async (): Promise<Save | null> => { const db = (await window.claude?.use("db")) as Db | null | undefined; return db ? (name, log) => db.doc(`plays/${name}`).set(log) : null; };
// what plays on the title is a file of its own beside the page. Read whole, because a phone won't play one it can't ask for in parts
const loop = fetch("title.mp4").then((r) => (r.ok ? r.blob() : null)).then((b) => b && URL.createObjectURL(b)).catch(() => null);
mountToastd(document.body, art, { film: { still: window.TD_STILL, loop }, build: window.TD_BUILD, save: store(), route: window.TD_ROUTE }).then((g) => { window.toastd = g; });
