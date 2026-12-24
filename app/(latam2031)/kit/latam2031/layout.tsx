import type { Metadata, Viewport } from "next";
import "../../../(hunny)/kit/hunny/hunny.css";
import "./latam.css";
import { VEIL0 } from "@/lib/hunny/veil0";

export const metadata: Metadata = {
  title: "LATAM 2031",
  description: "Letters between two cousins, from Christmas 2026 to March 2031: a made-up future of Latin America, told from real figures.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "LATAM 2031" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

// the faces Hunny's reader sets a book in (app/(hunny)/kit/hunny/layout.tsx)
const FONTS =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@400;500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body className="latam">
        <script dangerouslySetInnerHTML={{ __html: VEIL0 }} />
        {children}
      </body>
    </html>
  );
}
