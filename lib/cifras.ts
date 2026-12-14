import { favoriteCounts, shareCounts } from "@/lib/comunidad";
import { visitorCounts } from "@/lib/visitas";

export type PieceTally = {
  visitors: number | null;
  favorites: number | null;
  shares: number | null;
};

const empty = (): PieceTally => ({ visitors: null, favorites: null, shares: null });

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
