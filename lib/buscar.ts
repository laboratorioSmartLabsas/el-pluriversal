import { AUTHORS } from "@/lib/autores";
import { everyPiece, type Publication } from "@/lib/comunidad";

export type AuthorHit = {
  slug: string;
  name: string;
  photo: string;
};

export type TextHit = {
  id: string;
  title: string;
  authorName: string;
  authorSlug: string;
  excerpt: string;
};

export type SearchResult = {
  authors: AuthorHit[];
  titles: TextHit[];
  texts: TextHit[];
};

const LIMIT = 24;

export function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("es")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function matches(haystack: string, query: string) {
  const q = fold(query);
  if (q.length < 2) return false;
  const h = fold(haystack);
  if (h.includes(q)) return true;
  if (!/\d/.test(q)) return false;
  return h.replace(/ /g, "").includes(q.replace(/ /g, ""));
}

export function excerpt(text: string, query: string, radius = 48) {
  const clean = text.replace(/\s+/g, " ").trim();
  const q = fold(query).replace(/ /g, "");
  let compact = "";
  const at: number[] = [];
  for (let index = 0; index < clean.length; index += 1) {
    const base = clean[index].normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
    if (/[a-z0-9]/.test(base)) {
      compact += base;
      at.push(index);
    }
  }
  const hit = q ? compact.indexOf(q) : -1;
  if (hit < 0 || at.length === 0) {
    const cut = clean.slice(0, radius * 2).trim();
    return clean.length > cut.length ? `${cut}...` : cut;
  }
  const from = Math.max(0, at[hit] - radius);
  const last = at[Math.min(compact.length - 1, hit + q.length - 1)] + 1;
  const to = Math.min(clean.length, last + radius);
  let slice = clean.slice(from, to).trim();
  if (from > 0) slice = `...${slice}`;
  if (to < clean.length) slice = `${slice}...`;
  return slice;
}

export function searchCatalog(
  query: string,
  authors: { slug: string; name: string; photo: string; createdAt: number }[],
  pieces: Publication[],
): SearchResult {
  const q = query.trim().slice(0, 80);
  if (fold(q).length < 2) return { authors: [], titles: [], texts: [] };
  const authorsHit = authors
    .filter((author) => matches(author.name, q))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, LIMIT)
    .map(({ slug, name, photo }) => ({ slug, name, photo }));
  const titled = pieces
    .filter((piece) => matches(piece.title, q))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, LIMIT);
  const titledIds = new Set(titled.map((piece) => piece.id));
  const texts = pieces
    .filter((piece) => !titledIds.has(piece.id) && matches(piece.body, q))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, LIMIT);
  const asHit = (piece: Publication, around: boolean): TextHit => ({
    id: piece.id,
    title: piece.title,
    authorName: piece.authorName,
    authorSlug: piece.authorSlug || "",
    excerpt: around ? excerpt(piece.body, q) : excerpt(piece.body, ""),
  });
  return {
    authors: authorsHit,
    titles: titled.map((piece) => asHit(piece, false)),
    texts: texts.map((piece) => asHit(piece, true)),
  };
}

export async function searchArchive(query: string) {
  const pieces = await everyPiece();
  return searchCatalog(query, [...AUTHORS], pieces);
}
