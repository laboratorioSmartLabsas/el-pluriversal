import Link from "next/link";
import type { Publication } from "@/lib/comunidad";

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function kindOf(piece: Publication) {
  if (piece.image && piece.body.trim()) return "poster";
  if (piece.image) return "plate";
  return "note";
}

export function ClassifiedBoard({ pieces }: { pieces: Publication[] }) {
  const ordered = [...pieces].sort((a, b) => a.createdAt - b.createdAt);
  return (
    <ul className="classifieds">
      {ordered.map((piece) => {
        const kind = kindOf(piece);
        return (
          <li key={piece.id} className={`kind-${kind}`}>
            <Link href={`/p/${piece.id}`} className="classified">
              {piece.image ? <img src={piece.image} alt={piece.title} /> : null}
              <strong>{piece.title}</strong>
              {piece.body.trim() ? <p>{piece.body.trim()}</p> : null}
              <p className="classified-meta">
                <span>{piece.authorName}</span>
                <time dateTime={new Date(piece.createdAt).toISOString()}>{clock.format(piece.createdAt)}</time>
              </p>
              <span>ver más</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
