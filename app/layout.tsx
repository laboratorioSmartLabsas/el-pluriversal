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

export const metadata: Metadata = {
  title: {
    default: "Periódico El Pluriversal",
    template: "%s · El Pluriversal",
  },
  description:
    "atómico GALÁCTICO infinito. Manifiesto Pluriversal del 03/12/2026, Medellín, planeta Tierra.",
  applicationName: "El Pluriversal",
  openGraph: {
    title: "Periódico El Pluriversal",
    description:
      "atómico GALÁCTICO infinito. Manifiesto Pluriversal del 03/12/2026.",
    locale: "es_CO",
    type: "website",
    siteName: "El Pluriversal",
  },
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
