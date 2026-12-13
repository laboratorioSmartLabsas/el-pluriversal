import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";
import { libraryBySlug } from "@/lib/paper";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nota: string }>;
}): Promise<Metadata> {
  const { nota } = await params;
  return { title: libraryBySlug(nota)?.title ?? "Biblioteca" };
}

export default function LibraryPage({ params }: { params: Promise<{ nota: string }> }) {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la biblioteca…</p>}>
      <Library params={params} />
    </Suspense>
  );
}

async function Library({ params }: { params: Promise<{ nota: string }> }) {
  const { nota } = await params;
  const item = libraryBySlug(nota);
  if (!item) notFound();
  return <SectionFeed section="biblioteca" title={item.title} subsection={item.slug} />;
}
