import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";

export const metadata: Metadata = {
  title: "Wunderkammer",
};

export default function WunderkammerPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la sección…</p>}>
      <SectionFeed section="wunderkammer" title="Wunderkammer" />
    </Suspense>
  );
}
