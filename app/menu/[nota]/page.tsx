import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { SectionFeed } from "@/components/section-feed";
import { BlockPager } from "@/components/block-pager";
import { AUTHORS, bioPreview } from "@/lib/autores";
import { blockHref, blockSlice } from "@/lib/bloque";
import { piecesIn } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { libraryBySlug } from "@/lib/paper";
import { publicPage } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nota: string }>;
}): Promise<Metadata> {
  const { nota } = await params;
  const item = libraryBySlug(nota);
  if (!item) return { title: "Biblioteca" };
  return publicPage(`/menu/${item.slug}`, item.title);
}

export default function LibraryPage({
  params,
  searchParams,
}: {
  params: Promise<{ nota: string }>;
  searchParams: Promise<{ p?: string }>;
}) {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la biblioteca…</p>}>
      <Library params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Library({
  params,
  searchParams,
}: {
  params: Promise<{ nota: string }>;
  searchParams: Promise<{ p?: string }>;
}) {
  const { nota } = await params;
  const { p } = await searchParams;
  const item = libraryBySlug(nota);
  if (!item) notFound();
  if (item.slug === "biblioteca-de-autores") return <AuthorLibrary page={p} />;
  return (
    <SectionFeed
      section="biblioteca"
      title={item.title}
      subsection={item.slug}
      paged={item.slug === "biblioteca-general"}
      page={p}
      path={`/menu/${item.slug}`}
    />
  );
}

async function AuthorLibrary({ page }: { page?: string }) {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const pieces = await piecesIn("biblioteca", "biblioteca-de-autores");
  const authors = blockSlice(
    [...AUTHORS].sort((a, b) => b.createdAt - a.createdAt),
    page,
  );
  const path = "/menu/biblioteca-de-autores";
  return (
    <article className="hold">
      <p className="eyebrow">Biblioteca</p>
      <h1>Biblioteca de autores</h1>
      <ul className="author-shelf" id="bloque">
        {authors.items.map((author) => (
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
      <BlockPager
        previous={authors.page > 1 ? blockHref(path, authors.page - 1) : null}
        next={authors.page < authors.pages ? blockHref(path, authors.page + 1) : null}
      />
      <PieceStack pieces={pieces} />
      {maestro ? <Composer section="biblioteca" agenda={false} subsection="biblioteca-de-autores" /> : null}
      <EnergyGate />
      <Link href="/menu" className="hold-back">
        Volver a Biblioteca
      </Link>
    </article>
  );
}
