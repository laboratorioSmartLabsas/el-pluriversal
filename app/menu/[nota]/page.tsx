import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthorLinkMark } from "@/components/author-link-mark";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { SectionFeed } from "@/components/section-feed";
import { AUTHORS } from "@/lib/autores";
import { blockHref, blockSlice } from "@/lib/bloque";
import { ScoreMark } from "@/components/score-mark";
import { authorScoreMap, authorsByPoints } from "@/lib/cifras";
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
      pageSize={item.slug === "biblioteca-general" ? 10 : undefined}
    />
  );
}

async function AuthorLibrary({ page }: { page?: string }) {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const pieces = await piecesIn("biblioteca", "biblioteca-de-autores");
  const ranked = await authorsByPoints([...AUTHORS]);
  const scores = await authorScoreMap(AUTHORS);
  const authors = blockSlice(ranked, page, 10);
  const path = "/menu/biblioteca-de-autores";
  const previous = authors.page > 1 ? blockHref(path, authors.page - 1) : null;
  const next = authors.page < authors.pages ? blockHref(path, authors.page + 1) : null;
  return (
    <article className="hold">
      <p className="eyebrow">Biblioteca</p>
      <h1>Biblioteca de autores</h1>
      <AuthorPager previous={previous} next={next} />
      <ul className="author-shelf" id="bloque">
        {authors.items.map((author) => (
          <li key={author.slug}>
            <article>
              <ScoreMark value={scores.get(author.slug) ?? 0} />
              <Link href={`/autor/${author.slug}`}>
                <img src={author.photo} alt="" />
              </Link>
              <div>
                <h2>
                  <Link href={`/autor/${author.slug}`}>{author.name}</Link>
                  <AuthorLinkMark author={author} />
                </h2>
                <div className="author-bio author-bio-clip">
                  <p>{author.bio}</p>
                  <span className="author-bio-cut">
                    <span aria-hidden="true">...</span>
                    <Link href={`/autor/${author.slug}`} className="author-more">
                      ver más
                    </Link>
                  </span>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <AuthorPager previous={previous} next={next} />
      <PieceStack pieces={pieces} />
      {maestro ? <Composer section="biblioteca" agenda={false} subsection="biblioteca-de-autores" /> : null}
      <EnergyGate />
      <Link href="/menu" className="hold-back">
        Volver a Biblioteca
      </Link>
    </article>
  );
}

function AuthorPager({ previous, next }: { previous: string | null; next: string | null }) {
  if (!previous && !next) return null;
  return (
    <nav className="author-pager" aria-label="Listas de autores">
      {previous ? (
        <Link href={previous} rel="prev" aria-label="Autores anteriores">
          ↑
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next} rel="next" aria-label="Autores siguientes">
          ↓
        </Link>
      ) : null}
    </nav>
  );
}
