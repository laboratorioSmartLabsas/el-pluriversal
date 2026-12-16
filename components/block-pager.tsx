import Link from "next/link";

export function BlockPager({
  previous,
  next,
}: {
  previous: string | null;
  next: string | null;
}) {
  if (!previous && !next) return null;
  return (
    <nav className="block-pager" aria-label="Bloques">
      {previous ? (
        <Link href={previous} rel="prev">
          — anterior
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next} rel="next">
          siguiente —
        </Link>
      ) : null}
    </nav>
  );
}
