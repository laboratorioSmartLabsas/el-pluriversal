import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bodoni_Moda, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { CropMarks } from "@/components/crop-marks";
import { PitchFloat } from "@/components/pitch-float";
import { SiteFooter } from "@/components/site-footer";
import { MaestroBar } from "@/components/maestro-bar";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";
import { VisitTracker } from "@/components/visit-tracker";
import { LOGO_IMAGE, PAPER_NAME, SITE_ORIGIN, shareMetadata } from "@/lib/compartir";
import "./globals.css";

const display = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const text = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-news",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

const paperDescription =
  "atómico GALÁCTICO infinito. Manifiesto Pluriversal del 03/12/2026, Medellín, planeta Tierra.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: PAPER_NAME,
    template: "%s · El Pluriversal",
  },
  applicationName: "El Pluriversal",
  ...shareMetadata({
    headline: PAPER_NAME,
    description: "atómico GALÁCTICO infinito. Manifiesto Pluriversal del 03/12/2026.",
    path: "/",
    image: LOGO_IMAGE,
    imageAlt: PAPER_NAME,
  }),
  description: paperDescription,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${display.variable} ${text.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip" href="#contenido">
          Saltar al contenido
        </a>
        <CropMarks />
        <div className="paper">
          <Suspense fallback={<SiteHeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <Suspense fallback={null}>
            <MaestroBar />
          </Suspense>
          <main id="contenido" className="sheet">
            {children}
          </main>
          <SiteFooter />
          <div className="maestro-gate">
            <Link href="/maestro">maestro</Link>
          </div>
        </div>
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
        <PitchFloat />
      </body>
    </html>
  );
}
