export const BLOCK = 4;

export function blockSlice<T>(items: T[], raw: string | undefined, size = BLOCK) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const requested = Number(raw);
  const page =
    Number.isInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const start = (page - 1) * size;
  return { page, pages, items: items.slice(start, start + size) };
}

export function blockHref(path: string, page: number, query = "p") {
  if (page <= 1) return `${path}#bloque`;
  return `${path}?${query}=${page}#bloque`;
}
