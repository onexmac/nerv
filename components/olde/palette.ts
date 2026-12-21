// Olde's garments are drawn in code (components/olde/garments.ts), shaded as they are drawn, so their colours live
// here, one palette, as Sr. Cubo's do (preflight: an app that draws its art in code keeps its colours in palette.ts).
// Each colourway is a cloth: its face, the shade of a fold or an inside, and the line of a seam.
export type Cloth = { name: string; base: string; shade: string; line: string };

const c = (name: string, base: string, shade: string, line: string): Cloth => ({ name, base, shade, line });

export const CLOTH = {
  camel: c("Camel", "#c19a6b", "#a8825a", "#6e5235"),
  navy: c("Navy", "#26324a", "#1c2538", "#0e1320"),
  ecru: c("Ecru", "#ece4d3", "#ddd2bc", "#a89a80"),
  charcoal: c("Charcoal", "#4a4b4f", "#3b3c40", "#232427"),
  grey: c("Grey melange", "#a7a7a3", "#91918d", "#5d5d5a"),
  olive: c("Olive", "#6f6f4a", "#5c5c3c", "#383822"),
  bottle: c("Bottle green", "#2f4a3c", "#243b2f", "#13221a"),
  oxford: c("Oxford blue", "#bccbe0", "#a6b7cf", "#6f819c"),
  white: c("White", "#f7f6f2", "#e7e5df", "#b3afa6"),
  chocolate: c("Chocolate", "#5a3d2e", "#4a3125", "#2a1b14"),
  sand: c("Sand", "#d6c4a3", "#c3b08e", "#8d7b5d"),
  burgundy: c("Burgundy", "#6b2a33", "#58212a", "#341219"),
  black: c("Black", "#262523", "#1b1a19", "#0a0a09"),
  taupe: c("Taupe", "#8b7b6b", "#776959", "#4c4136"),
} as const;

export type ClothKey = keyof typeof CLOTH;

/** What a blazer shows between its lapels, and a repp tie's stripe. */
export const UNDER = { shirt: CLOTH.white, stripe: CLOTH.burgundy };
