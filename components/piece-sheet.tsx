import Link from "next/link";
import { AuthorLink, AuthorThumb } from "@/components/author-link";
import { EventBill } from "@/components/event-bill";
import { Geometry } from "@/components/geometry";
import { PieceFigures } from "@/components/piece-figures";
import { ScoreMark } from "@/components/score-mark";
import { authorByName, authorBySlug } from "@/lib/autores";
import { pieceScore, pieceTallies } from "@/lib/cifras";
import type { Publication } from "@/lib/comunidad";
import { firstWords } from "@/lib/semilla";

function writtenOn(when: string) {
  return when.startsWith("Escrito en");
}

export async function PieceStack({ pieces }: { pieces: Publication[] }) {
  if (pieces.length === 0) return null;
  const tallies = await pieceTallies(pieces.map((piece) => piece.id));
  return (
    <ul className="folio-stack">
      {pieces.map((piece) => (
        <li key={piece.id}>
          <PieceSheet piece={piece} tally={tallies.get(piece.id)} />
        </li>
      ))}
    </ul>
  );
}

export function PieceSheet({
  piece,
  tally,
}: {
  piece: Publication;
  tally?: { visitors: number | null; favorites: number | null; shares: number | null };
}) {
  const author = (piece.authorSlug && authorBySlug(piece.authorSlug)) || authorByName(piece.authorName);
  const words = piece.body.trim().split(/\s+/).filter(Boolean);
  const preview = firstWords(piece.body);
  const continues = words.length > 16;
  const agenda = piece.section === "agenda";
  const plain =
    piece.section === "wunderkammer" ||
    (piece.section === "biblioteca" && piece.subsection === "biblioteca-general");
  const figures = (
    <PieceFigures
      publicationId={piece.id}
      visitors={tally?.visitors ?? 0}
      favorites={tally?.favorites ?? 0}
      shares={tally?.shares ?? 0}
    />
  );
  return (
    <article className={plain ? "folio-sheet folio-plain" : "folio-sheet"}>
      <ScoreMark value={pieceScore(tally)} publicationId={piece.id} shares={tally?.shares ?? 0} />
      {plain ? null : <Geometry seed={piece.id} />}
      <h2>
        <Link href={`/p/${piece.id}`}>{piece.title}</Link>
      </h2>
      <p className="folio-by">
        {author ? <AuthorThumb name={piece.authorName} slug={piece.authorSlug} photo={author.photo} /> : null}
        <AuthorLink name={piece.authorName} slug={piece.authorSlug} />
        {!agenda && piece.when && !writtenOn(piece.when) ? <span>{piece.when}</span> : null}
        {!agenda && piece.place ? <span>{piece.place}</span> : null}
      </p>
      {agenda ? (
        <EventBill
          when={piece.when}
          place={piece.place}
          image={piece.image}
          title={piece.title}
          frame="folio"
          shareId={piece.id}
        />
      ) : piece.image ? (
        <img className="folio-flyer" src={piece.image} alt={`Afiche de ${piece.title}`} />
      ) : null}
      {plain ? null : figures}
      <p className="folio-lead">
        {preview}
        {continues ? (
          <span className="folio-continues">
            ...{" "}
            <Link href={`/p/${piece.id}`} className="folio-more">
              ver más
            </Link>
          </span>
        ) : (
          <>
            {" "}
            <Link href={`/p/${piece.id}`} className="folio-more">
              ver más
            </Link>
          </>
        )}
      </p>
      {writtenOn(piece.when) ? <p className="piece-written">{piece.when}</p> : null}
      {piece.credit ? <p className="piece-source">{piece.credit}</p> : null}
      {plain ? figures : null}
    </article>
  );
}
