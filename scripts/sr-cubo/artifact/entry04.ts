// Sr. Cubo's eva04 (Marcos, 20 Dec): the install screen, Sr. Cubo on the home screen (lib/sr-cubo/install.ts), tried
// before it reaches the app. As eva01, with the install screen after the language every time, Android's first, and a
// bench switch on it to see iPhone's.
import { mountTower } from "../../../lib/sr-cubo/tower";

const log = (window as unknown as { SC_CHANGELOG?: string }).SC_CHANGELOG ?? "";
const version = log.match(/^## (\d+\.\d+\.\d+) · /m)?.[1];
mountTower(document.body, version ? { version, log: () => Promise.resolve(log) } : undefined, { bench: true, install: true });
