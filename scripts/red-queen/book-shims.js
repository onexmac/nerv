// What cover.ts and sheets.ts ask of Hunny's other modules, as little as the rulebook needs (book.src.js): a picture is
// fetched and decoded once, from where the page is; nothing is painted ahead onto sheets.
const kept = new Map();
export function picture(addr) {
  let k = kept.get(addr);
  if (!k) {
    k = {im: null};
    k.p = new Promise(res => {const im = new Image(); im.onload = () => im.decode().catch(() => {}).then(() => {k.im = im; res(im)}); im.onerror = () => res(null); im.src = addr});
    kept.set(addr, k);
  }
  return k.p;
}
export function pictureNow(addr) {const im = kept.get(addr)?.im; return im && im.complete && im.naturalWidth > 0 ? im : null}
export const paintPage = () => null, picturesReady = () => Promise.resolve(), preloadPictures = () => {};
