// Sr. Cubo's eva02 (Marcos, 20 Dec): the next release played as a first visit, every time: the language, then the
// install screen (lib/sr-cubo/install.ts), Android's first with a switch on it to see iPhone's, then the tutorial. It
// was eva04, the install screen's lab, until Marcos moved the first visit here: "for eva01 open it as old player".
// (eva01's bench, Solo from truck 6 and the jukebox, stays in eva01: here Solo starts on truck 1, as the app.)
import { mountTower } from "../../../lib/sr-cubo/tower";

const log = (window as unknown as { SC_CHANGELOG?: string }).SC_CHANGELOG ?? "";
const version = log.match(/^## (\d+\.\d+\.\d+) · /m)?.[1];
mountTower(document.body, version ? { version, log: () => Promise.resolve(log) } : undefined, { fresh: true });
