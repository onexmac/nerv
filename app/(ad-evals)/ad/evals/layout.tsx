import type { Metadata, Viewport } from "next";
import { techFontVars } from "@/lib/tech-fonts";
import "./globals.css";

// AD evals: the portal's technical look (components/tech-index), in a vvs.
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
    <html lang="es" className="antialiased" style={techFontVars}>
      <body>{children}</body>
    </html>
  );
}
