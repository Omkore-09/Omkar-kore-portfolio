import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionBlurFilter } from "@/components/MotionBlurFilter";
import { RouteSignal } from "@/components/RouteSignal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/data/site";
import { SHELL_ID } from "@/lib/filterIds";
import "./globals.css";

// Bundled with the project, so a build never depends on a font server.
// Archivo carries a width axis as well as weight: headings open out, labels stay normal.
const archivo = localFont({
  src: "./fonts/archivo-variable.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
});

// Vercel fills this in. On another host, set NEXT_PUBLIC_SITE_URL to your address.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name}, software developer`, template: `%s, ${site.name}` },
  description: site.positioning,
  openGraph: {
    title: `${site.name}, software developer`,
    description: site.positioning,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`}>
      <body>
        <MotionBlurFilter id="directional-blur" />
        <RouteSignal />
        <SiteHeader />
        <div id={SHELL_ID}>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
