// Red Fish off the page's own thread (fish-engine.js).   In: {id, ...what ask takes}   Out: {id, ...its answer} or {id, error}
import {engine} from './fish-engine.js';
const ready = engine();
self.onmessage = async ({data: d}) => {
  try {self.postMessage({id: d.id, ...await (await ready).ask(d)})}
  catch (e) {self.postMessage({id: d.id, error: String(e?.message || e)})}
};
