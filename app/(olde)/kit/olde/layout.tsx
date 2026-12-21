import type { Metadata, Viewport } from "next";
import "./globals.css";

// Olde: an old-money menswear house under one roof. Bodoni Moda for its voice and Inter for the shop's small
// print, from Google Fonts as in the artifact.
export const metadata: Metadata = {
  title: "Olde",
  description: "Eleven houses, one quiet wardrobe: old-money menswear under one roof.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Olde" },
};

// vvt: black beyond the frame (Safari's bars, the overscroll); the hero runs up under the island
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "light",
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&family=Inter:wght@400;500&family=Inter+Tight:wght@300;400;500&family=Jost:wght@300;400;500&display=swap";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>{children}</body>
    </html>
  );
}
