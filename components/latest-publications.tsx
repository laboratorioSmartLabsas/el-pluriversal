import { Suspense } from "react";
import { LatestRoll, type RollCard } from "@/components/latest-roll";
import { AUTHORS } from "@/lib/autores";
import { everyPiece } from "@/lib/comunidad";
import { placeOf } from "@/lib/paper";

export function LatestPublications() {
  return (
    <Suspense fallback={<p className="maestro-empty">Reuniendo las últimas publicaciones…</p>}>
      <LatestList />
    </Suspense>
  );
}

async function LatestList() {
  const hiddenFromRoll = new Set([
    "mi-reino-no-es-de-este-mundo",
    "pero-si-lo-es",
    "libertate",
    "usamos-parafrasis",
  ]);
  const pieces = (await everyPiece()).filter((piece) => !hiddenFromRoll.has(piece.id));
  const texts: (RollCard & { createdAt: number })[] = pieces.map((piece) => ({
    id: piece.id,
    kicker: placeOf(piece),
    title: piece.title,
    authorName: piece.authorName,
    authorSlug: piece.authorSlug || "",
    href: `/p/${piece.id}`,
    kind: "texto",
    createdAt: piece.createdAt,
  }));
  const authors: (RollCard & { createdAt: number })[] = AUTHORS.map((author) => ({
    id: `autor-${author.slug}`,
    kicker: "Nuevo Autor",
    title: "Nuevo Autor",
    authorName: author.name,
    authorSlug: author.slug,
    href: `/autor/${author.slug}`,
    kind: "autor",
    createdAt: author.createdAt,
  }));
  const items = [...texts, ...authors]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 10)
    .map(({ createdAt: _createdAt, ...item }) => item);

  return <LatestRoll items={items} />;
}
