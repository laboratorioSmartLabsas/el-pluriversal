import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { AuthorLink, AuthorThumb } from "@/components/author-link";
import { Debate } from "@/components/debate";
import { EventBill } from "@/components/event-bill";
import { Geometry } from "@/components/geometry";
import { PieceBody } from "@/components/piece-body";
import { PieceFigures } from "@/components/piece-figures";
import { PieceTools } from "@/components/piece-tools";
import { ScoreMark } from "@/components/score-mark";
import { SeePiece } from "@/components/see-piece";
import { authorByName, authorBySlug } from "@/lib/autores";
import { JsonLd } from "@/components/json-ld";
import { LOGO_IMAGE, openingFragment, paperTitle, shareMetadata } from "@/lib/compartir";
import { articleNode } from "@/lib/seo";
import { pieceScore, pieceTallies } from "@/lib/cifras";
import { debateOf, favored, openReader, pieceById, readerCookie } from "@/lib/comunidad";
import { SECTIONS, shelfOf } from "@/lib/paper";

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "medium",
  timeStyle: "short",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const piece = await pieceById(id);
  if (!piece) return { title: "Publicación" };
  const author = (piece.authorSlug && authorBySlug(piece.authorSlug)) || authorByName(piece.authorName);
  return {
    title: piece.title,
    ...shareMetadata({
      headline: paperTitle(piece.title),
      description: openingFragment(piece.body),
      path: `/p/${piece.id}`,
      image: piece.image || author?.photo || LOGO_IMAGE,
      imageAlt: piece.image ? `Afiche de ${piece.title}` : author?.name || piece.authorName,
      type: "article",
    }),
  };
}

export default function PiecePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la publicación…</p>}>
      <Piece params={params} />
    </Suspense>
  );
}

async function Piece({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const piece = await pieceById(id);
  if (!piece) notFound();
  const userId = await openReader((await cookies()).get(readerCookie.name)?.value);
  const comments = await debateOf(piece.id, userId);
  const saved = userId ? await favored(userId, piece.id) : false;
  const tally = (await pieceTallies([piece.id])).get(piece.id);
  const section = SECTIONS.find((item) => item.key === piece.section);
  const note = piece.subsection ? shelfOf(piece.subsection) : null;
  const backHref = note
    ? `${note.parent}/${note.slug}`
    : piece.section === "agenda"
      ? "/agenda/eventos"
      : (section?.href ?? "/");
  const backLabel = note?.title ?? (piece.section === "agenda" ? "Eventos" : (section?.label ?? "la sección"));
  const author = (piece.authorSlug && authorBySlug(piece.authorSlug)) || authorByName(piece.authorName);

  return (
    <article className="piece">
      <JsonLd data={articleNode(piece)} />
      <SeePiece publicationId={piece.id} />
      <ScoreMark value={pieceScore(tally)} publicationId={piece.id} shares={tally?.shares ?? 0} />
      <p className="eyebrow">{note ? `${section?.label ?? "El Pluriversal"} · ${note.title}` : (section?.label ?? "Publicación")}</p>
      <Geometry seed={piece.id} />
      <PieceTools publicationId={piece.id} title={piece.title} favored={saved} loggedIn={Boolean(userId)} />
      <h1>{piece.title}</h1>
      <p className="piece-meta">
        {author ? <AuthorThumb name={piece.authorName} slug={piece.authorSlug} photo={author.photo} /> : null}
        <AuthorLink name={piece.authorName} slug={piece.authorSlug} />
        {piece.section === "agenda" ? (
          ""
        ) : (
          <>
            {piece.when && !piece.when.startsWith("Escrito en") ? ` · ${piece.when}` : ""}
            {piece.place ? ` · ${piece.place}` : ""}
            {` · ${clock.format(piece.createdAt)}`}
          </>
        )}
      </p>
      <PieceFigures
        publicationId={piece.id}
        visitors={tally?.visitors ?? null}
        favorites={tally?.favorites ?? null}
        shares={tally?.shares ?? null}
      />
      {piece.section === "agenda" ? (
        <EventBill when={piece.when} place={piece.place} image={piece.image} title={piece.title} frame="piece" />
      ) : piece.image ? (
        <img className="piece-flyer" src={piece.image} alt={`Afiche de ${piece.title}`} />
      ) : null}
      <PieceBody body={piece.body} />
      {piece.when.startsWith("Escrito en") ? <p className="piece-written">{piece.when}</p> : null}
      {piece.credit ? <p className="piece-source">{piece.credit}</p> : null}
      {piece.source ? (
        <p className="piece-source">
          Tomado del libro <cite>{piece.source}</cite>
          {piece.sourceYear ? `, publicado en ${piece.sourceYear}` : ""}.
        </p>
      ) : null}
      <PieceTools publicationId={piece.id} title={piece.title} favored={saved} loggedIn={Boolean(userId)} />
      <Debate publicationId={piece.id} comments={comments} loggedIn={Boolean(userId)} />
      <Link href={backHref} className="hold-back">
        Volver a {backLabel}
      </Link>
    </article>
  );
}
