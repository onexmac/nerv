// Sr. Cubo's colours, every one the game's code draws with: its tokens for code. The cubes are pixel art shaded as
// they are drawn (./skins.ts mixes these into each cube's light, glow and edges), so their colours live here rather
// than in tower.css, which keeps the page's (Marcos, 20 Dec: an app that draws its art in code keeps one palette.ts;
// scripts/eva/preflight.mjs takes it as the app's tokens).
import type { Square } from "./skins";

export type Shades = { D: string; M: string; L: string; H: string };
export const WHITE = "#ffffff";
// mid is the hue's own colour; the others keep the readout's steps from it (dark ~0.64 of mid, light 1.15, hi 1.34)
export const SHADES: Record<Square | "cubo" | "crate" | "gold", Shades> = {
  red: { D: "#a3172b", M: "#ee3b4e", L: "#ff8c97", H: "#ffd3d8" },
  orange: { D: "#a84600", M: "#ff7a14", L: "#ffad66", H: "#ffe1c4" },
  yellow: { D: "#7f8400", M: "#d9e02a", L: "#f2f67a", H: "#fdfed2" },
  green: { D: "#0b7d59", M: "#2ad3a0", L: "#7de9c8", H: "#cff8ea" },
  blue: { D: "#1c5fc4", M: "#47a6ff", L: "#93caff", H: "#d6ebff" },
  pink: { D: "#a8137a", M: "#ff4fc4", L: "#ff9ade", H: "#ffd8f2" },
  cubo: { D: "#56709f", M: "#e0e7f4", L: "#eff3fa", H: WHITE },   // (a tad lighter, Marcos, 18 Dec)
  crate: { D: "#3a3d4e", M: "#7d8296", L: "#a4a9bb", H: "#d3d6e0" },  // (a crate in the truck: grey, no colour's)
  gold: { D: "#7a4b0c", M: "#f6c453", L: "#fde6a6", H: WHITE },   // (points rising: the keys' honey)
};
// a cubo that won't fit, Cargo on: its rings (./skins.ts redRings), tower.css's --red
export const NOFIT = "#ff3b4e";
// a key off (./skins.ts blockKeySvg): the wells' dark
export const KEY_OFF: Shades = { D: "#0e0d12", M: "#2c2a33", L: "#3d3a46", H: "#57535f" };
// the cube code (./qrc.ts): the black round a saved picture of it, and the warehouse's dark floor under its squares
export const QR_GROUND = "#000", QR_FLOOR = "#15161c";
