import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { SectionFeed } from "@/components/section-feed";
import { AUTHORS, bioPreview } from "@/lib/autores";
import { piecesIn } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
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
  if (item.slug === "biblioteca-de-autores") return <AuthorLibrary />;
  return <SectionFeed section="biblioteca" title={item.title} subsection={item.slug} />;
}

async function AuthorLibrary() {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const pieces = await piecesIn("biblioteca", "biblioteca-de-autores");
  return (
    <article className="hold">
      <p className="eyebrow">Biblioteca</p>
      <h1>Biblioteca de autores</h1>
      <ul className="author-shelf">
        {AUTHORS.map((author) => (
          <li key={author.slug}>
            <article>
              <Link href={`/autor/${author.slug}`}>
                <img src={author.photo} alt="" />
              </Link>
              <div>
                <h2>
                  <Link href={`/autor/${author.slug}`}>{author.name}</Link>
                </h2>
                <div className="author-bio">
                  {bioPreview(author.bio).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <Link href={`/autor/${author.slug}`} className="folio-more">
                  ver más
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <PieceStack pieces={pieces} />
      {maestro ? <Composer section="biblioteca" agenda={false} subsection="biblioteca-de-autores" /> : null}
      <EnergyGate />
      <Link href="/menu" className="hold-back">
        Volver a Biblioteca
      </Link>
    </article>
  );
}
