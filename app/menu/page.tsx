import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";

export const metadata: Metadata = {
  title: "Biblioteca",
};

export default function MenuPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la sección…</p>}>
      <SectionFeed section="biblioteca" title="Biblioteca" />
    </Suspense>
  );
}
