import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/wunderkammer", "Wunderkammer");

export default function WunderkammerPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la sección…</p>}>
      <Wunderkammer searchParams={searchParams} />
    </Suspense>
  );
}

async function Wunderkammer({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  return (
    <SectionFeed
      section="wunderkammer"
      title="Wunderkammer"
      paged
      page={p}
      path="/wunderkammer"
      pageSize={7}
    />
  );
}
