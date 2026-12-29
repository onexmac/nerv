import type { Metadata, Viewport } from "next";
import "./globals.css";

// Quiver: its Library screen, in Geist as there, from Google Fonts as in the artifact.
export const metadata: Metadata = {
  title: "Quiver",
  description: "The Library screen of quiver.ai, redrawn, with its icon sets.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Quiver" },
};

// vvt: black beyond the frame (Safari's bars, the overscroll); the page runs up under the island
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "dark",
};

const FONTS = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500&display=swap";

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
