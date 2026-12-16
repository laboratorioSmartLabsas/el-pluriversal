import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/agenda", "Agenda cultural");

export default function AgendaPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la agenda…</p>}>
      <SectionFeed section="agenda" title="Agenda cultural" />
    </Suspense>
  );
}
