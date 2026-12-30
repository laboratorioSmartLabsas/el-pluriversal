import { favoriteCounts, piecesIn, shareCounts } from "@/lib/comunidad";
import { visitorCounts } from "@/lib/visitas";

export type PieceTally = {
  visitors: number | null;
  favorites: number | null;
  shares: number | null;
};

const empty = (): PieceTally => ({ visitors: null, favorites: null, shares: null });

export function pieceScore(tally: PieceTally | undefined) {
  const visitors = tally?.visitors ?? 0;
  const favorites = tally?.favorites ?? 0;
  const shares = tally?.shares ?? 0;
  return visitors + favorites * 3 + shares * 3;
}

export async function piecesByPoints<T extends { id: string; createdAt: number }>(pieces: T[]) {
  const tallies = await pieceTallies(pieces.map((piece) => piece.id));
  return [...pieces].sort((a, b) => {
    const diff = pieceScore(tallies.get(b.id)) - pieceScore(tallies.get(a.id));
    if (diff !== 0) return diff;
    return b.createdAt - a.createdAt;
  });
}

export async function authorScoreMap(authors: readonly { slug: string; name: string }[]) {
  const [general, wunder] = await Promise.all([
    piecesIn("biblioteca", "biblioteca-general"),
    piecesIn("wunderkammer"),
  ]);
  const pieces = [...general, ...wunder];
  const tallies = await pieceTallies(pieces.map((piece) => piece.id));
  const scores = new Map<string, number>();
  for (const author of authors) scores.set(author.slug, 0);
  for (const piece of pieces) {
    const author = authors.find(
      (item) => item.slug === piece.authorSlug || (!piece.authorSlug && item.name === piece.authorName),
    );
    if (!author) continue;
    scores.set(author.slug, (scores.get(author.slug) ?? 0) + pieceScore(tallies.get(piece.id)));
  }
  return scores;
}

export async function authorsByPoints<T extends { slug: string; name: string; createdAt: number }>(authors: T[]) {
  const scores = await authorScoreMap(authors);
  return [...authors].sort((a, b) => {
    const diff = (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0);
    if (diff !== 0) return diff;
    return b.createdAt - a.createdAt;
  });
}

export async function pieceTallies(ids: string[]) {
  const wanted = [...new Set(ids)];
  const tallies = new Map<string, PieceTally>();
  try {
    const [visitors, favorites, shares] = await Promise.all([
      visitorCounts(),
      favoriteCounts(),
      shareCounts(),
    ]);
    for (const id of wanted) {
      tallies.set(id, {
        visitors: visitors.get(id) ?? 0,
        favorites: favorites.get(id) ?? 0,
        shares: shares.get(id) ?? 0,
      });
    }
  } catch {
    for (const id of wanted) tallies.set(id, empty());
  }
  return tallies;
}
