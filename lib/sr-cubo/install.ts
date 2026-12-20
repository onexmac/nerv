// Sr. Cubo on the home screen (Marcos, 20 Dec: "Can we wrap it as an apk for android users? So instead of installing
// the web app they have an install the cubes screen?"). Android: the app's manifest (public/kit/sr-cubo/) lets Chrome
// install it as a real Android app (Chrome makes the APK itself, a WebAPK); Chrome hands the page its install prompt
// (beforeinstallprompt), kept here and opened by the install screen's key. iPhone has no prompt: the screen shows
// the steps, Share and Add to Home Screen. Played from the home screen already: no screen.

type Prompted = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
let deferred: Prompted | null = null;
const KEY = "sr-cubo-install";
const keep = (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* (not kept) */ } };
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as Prompted; });
  window.addEventListener("appinstalled", () => { deferred = null; keep("done"); });
}

export type Platform = "android" | "ios" | "other";
export function platform(): Platform {
  const ua = navigator.userAgent || "";
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "other";
}
/** Opened from the home screen, as an app. */
export function installed(): boolean {
  const m = (q: string) => typeof matchMedia === "function" && matchMedia(q).matches;
  return m("(display-mode: standalone)") || m("(display-mode: fullscreen)") || (navigator as { standalone?: boolean }).standalone === true;
}
/** A phone in its browser: the screen can be offered (Options keeps it after the first time). */
export const offer = () => !installed() && platform() !== "other";
/** The first time only: after the language, before the tutorial. */
export function firstOffer(): boolean {
  if (!offer()) return false;
  try { return localStorage.getItem(KEY) === null; } catch { return false; }
}
/** Seen: not shown again on its own. */
export const seen = () => keep("seen");
/** Chrome has handed over its install prompt. */
export const canPrompt = () => !!deferred;
/** Chrome's install dialog; "none" when it hasn't one to give (not yet, or not Chrome). */
export async function prompt(): Promise<"accepted" | "dismissed" | "none"> {
  const d = deferred;
  if (!d) return "none";
  deferred = null;
  await d.prompt();
  const { outcome } = await d.userChoice;
  if (outcome === "accepted") keep("done");
  return outcome;
}
