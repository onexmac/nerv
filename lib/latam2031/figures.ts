// The figures of LATAM 2031, in one place: the pages of figures in the book (scripts/latam2031/art.mjs draws them) and
// the overview under it (overview.ts) are made from these. `real`: other people's numbers, up to the end of 2026.
// From 2027 on they are the story's. Where each comes from: the book's last chapter and `SOURCES` in overview.ts.
//
// bill: what Anthropic pays for computing in the year, in thousand millions of dollars (`meant`: what it had planned).
// gdp: Latin America and the Caribbean, billions (10^12) of dollars at current prices; `imf`: the IMF's own path
// (World Economic Outlook, October 2026). growth: real, per cent. top1/next9/mid40/low50: shares of what is owned.
// rich/rest: people of working age, out of 100, who used AI.
export type Year = { y: number; real: boolean; bill: number; meant?: number; gdp: number; imf: number; growth: number; top1: number; next9: number; mid40: number; low50: number; rich?: number; rest?: number };
export const YEARS: Year[] = [
  { y: 2025, real: true, bill: 7.3, gdp: 7.08, imf: 7.08, growth: 2.4, top1: 36, next9: 33, mid40: 28, low50: 3 },
  { y: 2026, real: true, bill: 31, gdp: 8.23, imf: 8.23, growth: 1.9, top1: 36, next9: 33, mid40: 28, low50: 3, rich: 28.8, rest: 16.2 },
  { y: 2027, real: false, bill: 78, gdp: 8.5, imf: 8.66, growth: 1.6, top1: 37, next9: 33, mid40: 27, low50: 3, rich: 36, rest: 20 },
  { y: 2028, real: false, bill: 94, meant: 140, gdp: 8.1, imf: 9.02, growth: -0.9, top1: 36, next9: 33, mid40: 28, low50: 3, rich: 41, rest: 22 },
  { y: 2029, real: false, bill: 88, gdp: 8.2, imf: 9.46, growth: 0.8, top1: 38, next9: 33, mid40: 26, low50: 3, rich: 47, rest: 25 },
  { y: 2030, real: false, bill: 165, gdp: 8.7, imf: 9.93, growth: 2.1, top1: 40, next9: 33, mid40: 25, low50: 2, rich: 60, rest: 30 },
];
/** Dollars the region produced for each dollar on the bill. */
export const perDollar = (d: Year) => Math.round((d.gdp * 1000) / d.bill);
