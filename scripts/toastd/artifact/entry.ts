// TOASTD's eva01, the workshop: the game with its bench, its art riding in the page.
import { mountToastd, type Art } from "../../../lib/toastd/game";
declare global { interface Window { TD_ART: { atlas: Art["atlas"]; img: Record<string, string> }; toastd?: Awaited<ReturnType<typeof mountToastd>> } }
const { atlas, img } = window.TD_ART;
mountToastd(document.body, { atlas, url: (n) => img[n] }).then((g) => { window.toastd = g; document.getElementById("wait")?.remove(); });
