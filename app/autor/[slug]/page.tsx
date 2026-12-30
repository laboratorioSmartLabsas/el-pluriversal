import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthorLinkMark } from "@/components/author-link-mark";
import { AuthorShare } from "@/components/author-share";
import { JsonLd } from "@/components/json-ld";
import { PieceStack } from "@/components/piece-sheet";
import { ScoreMark } from "@/components/score-mark";
import { authorBySlug, bioParagraphs } from "@/lib/autores";
import { openingFragment, paperTitle, shareMetadata } from "@/lib/compartir";
import { authorScoreMap } from "@/lib/cifras";
import { piecesByAuthor } from "@/lib/comunidad";
import { personNode } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = authorBySlug(slug);
  if (!author) return { title: "Autor" };
  const description = openingFragment(author.bio);
  return {
    title: author.name,
    ...shareMetadata({
      headline: paperTitle(`Autor · ${author.name}`),
      description,
      path: `/autor/${author.slug}`,
      image: author.photo,
      imageAlt: author.name,
    }),
  };
}

export default function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo el autor…</p>}>
      <Author params={params} />
    </Suspense>
  );
}

async function Author({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = authorBySlug(slug);
  if (!author) notFound();
  const pieces = await piecesByAuthor(author.slug);
  const scores = await authorScoreMap([author]);

  return (
    <article className="hold author-page">
      <JsonLd data={personNode(author)} />
      <ScoreMark value={scores.get(author.slug) ?? 0} />
      <p className="eyebrow">Biblioteca de autores</p>
      <div className="author-portrait">
        <img src={author.photo} alt="" />
        <AuthorLinkMark author={author} />
      </div>
      <div className="author-heading">
        <h1>{author.name}</h1>
        <AuthorShare name={author.name} slug={author.slug} />
      </div>
      <div className="author-bio">
        {bioParagraphs(author.bio).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <h2>Publicaciones</h2>
      {pieces.length === 0 ? (
        <p>Todavía no hay publicaciones de {author.name}.</p>
      ) : (
        <PieceStack pieces={pieces} />
      )}
      <Link href="/menu/biblioteca-de-autores" className="hold-back">
        Volver a Biblioteca de autores
      </Link>
    </article>
  );
}
