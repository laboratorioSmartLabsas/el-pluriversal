import Link from "next/link";
import { authorByName, authorBySlug } from "@/lib/autores";

export function AuthorLink({ name, slug = "" }: { name: string; slug?: string }) {
  const author = (slug && authorBySlug(slug)) || authorByName(name);
  if (!author) return <span>{name}</span>;
  return (
    <Link href={`/autor/${author.slug}`} className="author-link">
      {author.name}
    </Link>
  );
}
