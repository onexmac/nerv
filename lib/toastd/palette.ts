// Every colour TOASTD's code uses. The paintings bring their own; these are the light and the air between them, sampled
// from each world's far painting, and the few marks the game draws over them.
import type { WorldKey } from "./level";
export type RGB = readonly [number, number, number];
type Air = { /** the far painting's own air: what distance fades to */ haze: RGB; /** the light behind everything, on every edge */ rim: RGB; mist: RGB; /** the dark at the foot of the screen */ deep: RGB };
export const AIR: Record<WorldKey, Air> = {
  O: { haze: [0.95, 0.6, 0.25], rim: [1, 0.86, 0.52], mist: [1, 0.76, 0.42], deep: [0.2, 0.08, 0.04] },
  B: { haze: [0.38, 0.77, 0.94], rim: [0.8, 0.96, 1], mist: [0.72, 0.92, 1], deep: [0.03, 0.12, 0.2] },
  R: { haze: [0.9, 0.18, 0.18], rim: [1, 0.64, 0.5], mist: [1, 0.42, 0.34], deep: [0.18, 0.02, 0.04] },
};
export const INK: RGB = [0.1, 0.075, 0.07];
export const PAPER: RGB = [1, 0.965, 0.89];
/** The middle of any light he aims with. */
export const LIGHT: RGB = [1, 0.995, 0.98];
/** The moss he has to get to, lit. */
export const MOSS: RGB = [0.78, 1, 0.45];
export const FIRE: RGB = [1, 0.72, 0.3];
export const HOT: RGB = [1, 0.42, 0.14];
/** What his claws leave on ice, and what comes off it. */
export const FROST: RGB = [0.9, 1, 0.98];
/** The smoke behind a rolling fireball. */
export const SOOT: RGB = [0.3, 0.12, 0.1];
/** The lava under its painted skin: what its drips are, the glow just below it, and what it all sinks into. */
export const LAVA: Record<"body" | "warm" | "deep", RGB> = { body: [0.34, 0.03, 0.045], warm: [0.93, 0.24, 0.05], deep: [0.42, 0.03, 0.04] };
export const ARC: RGB = [0.7, 0.93, 1];
/** A spring wall's cushion: a colour nothing else here has, so it never reads as moss, a hazard or a mark. */
export const SPRING: RGB = [1, 0.34, 0.6];
/** His sword: the one light that is his. Nothing that hurts, holds or moves has this colour. */
export const BLADE: RGB = [0.41, 0.16, 1];
/** The two swap blocks' lamps: round and amber, diamond and mint. */
export const LAMPS: [RGB, RGB] = [[1, 0.66, 0.2], [0.36, 1, 0.72]];
/** A lit hydrant: his mark on the way up. */
export const LAMP: RGB = [1, 0.2, 0.12];
export const WARN: RGB = [1, 0.27, 0.2];
export const mix3 = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** The interface's own: a cream card and charcoal keys, as the coffee app he sent has them (Marcos, 31 Dec: "hud in menu above like
 *  this, very clean"), and the home page, "very white". */
export const UI = {
  ink: "#242424", key: "#313030", knob: "#5e5c59", // the silhouettes; a pill, and what's lit in it
  paper: "#e9e5dc", page: "#ffffff", // the card; and the page it unfolds into
  word: "#121212", pale: "#eeedea", // the name; and a letter of it that isn't open yet
};
/** One of those, as the pictures' colours are. */
export const rgb = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as unknown as RGB;

/** What hangs between the banks of the last blow's dust (./dust.ts), head to foot, as they were painted. */
export const DUST: [RGB, RGB, RGB] = [[0.992, 0.698, 0.345], [0.98, 0.643, 0.314], [0.941, 0.588, 0.298]];
/** A colour for a plain canvas. */
export const ink = (c: RGB, a = 1) => `rgba(${c.map((v) => Math.round(v * 255)).join(",")},${a})`;
