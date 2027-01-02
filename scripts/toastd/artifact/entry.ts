// TOASTD's eva01, the workshop: the game with its bench, its art riding in the page. Its play log goes to the artifact's
// own database, a document for every couple of hundred records; opened anywhere else, there is none and nothing is kept.
import { mountToastd, type Art } from "../../../lib/toastd/game";
import type { Banks } from "../../../lib/toastd/dust";
import type { Leg } from "../../../lib/toastd/route";
import type { Save } from "../../../lib/toastd/telemetry";
type Db = { doc(path: string): { set(data: object): Promise<void> } };
declare global { interface Window { TD_BUILD: string; TD_STILL: string; TD_ROUTE: Leg[][]; TD_DUST?: Banks; claude?: { use(name: string): Promise<unknown> }; toastd?: Awaited<ReturnType<typeof mountToastd>> } }
// the page stands before its art is there: that comes last in the file, as plain text, and is read once the page has been painted
const art = new Promise<Art>((done) => {
  const read = () => requestAnimationFrame(() => setTimeout(() => { const { atlas, img } = JSON.parse(document.getElementById("tdArt")!.textContent!) as { atlas: Art["atlas"]; img: Record<string, string> }; done({ atlas, url: (n) => img[n] }); }));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", read, { once: true }); else read();
});
const store = async (): Promise<Save | null> => { const db = (await window.claude?.use("db")) as Db | null | undefined; return db ? (name, log) => db.doc(`plays/${name}`).set(log) : null; };
// what plays on the title is a file of its own beside the page. Read whole, because a phone won't play one it can't ask for in parts
const whole = <T,>(name: string, as: (r: Response) => Promise<T>) => fetch(name).then((r) => (r.ok ? as(r) : null)).catch(() => null), film = (name: string) => whole(name, async (r) => URL.createObjectURL(await r.blob()));
// the long one is counted as it comes, so that a tap before it's here sees the letters fill with what is still on its way
let came = 0;
const counted = (name: string) => whole(name, async (r) => {
  const all = +(r.headers.get("content-length") ?? 0) || 15e6, from = r.body?.getReader(), parts: BlobPart[] = []; let n = 0;
  if (!from) return URL.createObjectURL(await r.blob());
  for (;;) { const { done, value } = await from.read(); if (done) break; parts.push(value as BlobPart); n += value.length; came = Math.min(0.99, n / all); }
  came = 1; return URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
});
const intro = { film: counted("intro.mp4"), sound: whole("intro.mp3", (r) => r.arrayBuffer()), share: () => came, dust: window.TD_DUST }, loop = film("title.mp4");
mountToastd(document.body, art, { film: { still: window.TD_STILL, loop }, intro, build: window.TD_BUILD, save: store(), route: window.TD_ROUTE }).then((g) => { window.toastd = g; });
