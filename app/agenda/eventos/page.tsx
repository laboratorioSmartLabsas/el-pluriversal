import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/agenda/eventos", "Eventos");

export default function EventosPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo los eventos…</p>}>
      <SectionFeed section="agenda" title="Eventos" />
    </Suspense>
  );
}
