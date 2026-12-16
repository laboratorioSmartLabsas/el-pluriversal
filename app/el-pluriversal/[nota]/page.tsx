import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionFeed } from "@/components/section-feed";
import { subsectionBySlug } from "@/lib/paper";
import { publicPage } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nota: string }>;
}): Promise<Metadata> {
  const { nota } = await params;
  const item = subsectionBySlug(nota);
  if (!item) return { title: "El Pluriversal" };
  return publicPage(`/el-pluriversal/${item.slug}`, item.title);
}

export default function SubsectionPage({ params }: { params: Promise<{ nota: string }> }) {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la nota…</p>}>
      <Subsection params={params} />
    </Suspense>
  );
}

async function Subsection({ params }: { params: Promise<{ nota: string }> }) {
  const { nota } = await params;
  const item = subsectionBySlug(nota);
  if (!item) notFound();
  return <SectionFeed section="el-pluriversal" title={item.title} subsection={item.slug} />;
}
