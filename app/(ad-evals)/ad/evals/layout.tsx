import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/instrument-serif/index.css";
import { techFontVars } from "@/lib/tech-fonts";
import { fontVars } from "@/lib/fonts";
import "./globals.css";

// AD evals: a dark head and a warm sheet of cards; Instrument Serif for the title and the headlines (Marcos, 20 Dec:
// "Better use of typography, more editorial"), Inter for the reading, mono for the labels, Chakra Petch for the scores.
const display = localFont({
  src: [
    { path: "../../../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
});

export const metadata: Metadata = {
  title: "AD evals",
  description: "Cada app de Adelante contra lo que toda app tiene que cumplir, en cada build.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "AD evals" },
};

// vvs: black beyond the frame (Safari's bars, the overscroll)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="antialiased" style={{ ...techFontVars, ...fontVars({ "--font-display-face": [display, "Instrument Serif"] }) }}>
      <body>{children}</body>
    </html>
  );
}
