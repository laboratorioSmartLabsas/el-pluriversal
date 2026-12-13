import Link from "next/link";

export function StickyNotes({
  notes,
  base,
}: {
  notes: readonly { slug: string; title: string }[];
  base: string;
}) {
  return (
    <ul className="sticky-board">
      {notes.map((item) => (
        <li key={item.slug}>
          <Link href={`${base}/${item.slug}`} className="sticky-note">
            <strong>{item.title}</strong>
            <span>ver más</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
