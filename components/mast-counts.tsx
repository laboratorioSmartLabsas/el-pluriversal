import { Suspense } from "react";
import { everyPiece } from "@/lib/comunidad";
import { readStats } from "@/lib/visitas";

const number = new Intl.NumberFormat("es-CO");

function CountRow({
  authors,
  visitors,
  pieces,
}: {
  authors: string;
  visitors: string;
  pieces: string;
}) {
  return (
    <ul className="mast-counts" aria-label="Cifras del periódico">
      <li>
        <span>Autores</span>
        <strong>{authors}</strong>
      </li>
      <li>
        <span>Visitantes</span>
        <strong>{visitors}</strong>
      </li>
      <li>
        <span>Publicaciones</span>
        <strong>{pieces}</strong>
      </li>
    </ul>
  );
}

function activeAuthors(pieces: { authorSlug?: string; authorName: string }[]) {
  const ids = new Set<string>();
  for (const piece of pieces) {
    const slug = piece.authorSlug?.trim();
    if (slug) {
      ids.add(slug);
      continue;
    }
    const name = piece.authorName.trim().toLocaleLowerCase("es");
    if (name) ids.add(`nombre:${name}`);
  }
  return ids.size;
}

async function LiveCounts() {
  try {
    const [pieces, stats] = await Promise.all([everyPiece(), readStats()]);
    return (
      <CountRow
        authors={number.format(activeAuthors(pieces))}
        visitors={number.format(stats.visitors)}
        pieces={number.format(pieces.length)}
      />
    );
  } catch {
    return <CountRow authors="—" visitors="—" pieces="—" />;
  }
}

export function MastCounts() {
  return (
    <Suspense fallback={<CountRow authors="—" visitors="—" pieces="—" />}>
      <LiveCounts />
    </Suspense>
  );
}
