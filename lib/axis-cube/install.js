// The Cubes on the home screen (Marcos, 20 Dec: "Can we use the cube os design style for a landing page like the one
// we are making for sr. Cubo ... It has to have the cubes cubo flipping and clacking"). As Sr. Cubo's (lib/sr-cubo/
// install.ts): Android's Chrome installs the app from its manifest (public/kit/axis-cube/manifest.webmanifest) and hands
// the page its prompt (beforeinstallprompt), kept here and opened by the landing's INSTALL; an iPhone has no prompt, so
// the landing shows the steps, Share and Add to Home Screen. Opened from the home screen already: no landing.

let deferred = null;
const KEY = 'axis-cube-install';
const keep = (v) => { try { localStorage.setItem(KEY, v); } catch { /* (not kept) */ } };
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; keep('done'); });
}

/** 'android', 'ios' or 'other' (a computer). */
export function platform() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'other';
}
/** Opened from the home screen, as an app. */
export function installed() {
  const m = (q) => typeof matchMedia === 'function' && matchMedia(q).matches;
  return m('(display-mode: standalone)') || m('(display-mode: fullscreen)') || (typeof navigator !== 'undefined' && navigator.standalone === true);
}
/** A phone in its browser, the first time: the landing comes up on its own once. */
export function firstOffer() {
  if (installed() || platform() === 'other') return false;
  try { return localStorage.getItem(KEY) === null; } catch { return false; }
}
/** Seen: not shown again on its own. */
export const seen = () => { try { if (!localStorage.getItem(KEY)) keep('seen'); } catch { /* (not kept) */ } };
/** Chrome has handed over its install prompt. */
export const canPrompt = () => !!deferred;
/** Chrome's install dialog: 'accepted', 'dismissed', or 'none' when it hasn't one to give (not yet, or not Chrome). */
export async function prompt() {
  const d = deferred;
  if (!d) return 'none';
  deferred = null;
  await d.prompt();
  const { outcome } = await d.userChoice;
  if (outcome === 'accepted') keep('done');
  return outcome;
}
