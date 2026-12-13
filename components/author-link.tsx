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

export function AuthorThumb({ name, slug = "", photo }: { name: string; slug?: string; photo: string }) {
  const author = (slug && authorBySlug(slug)) || authorByName(name);
  if (!author) return <img src={photo} alt="" />;
  return (
    <Link href={`/autor/${author.slug}`} className="author-thumb" aria-label={author.name}>
      <img src={author.photo} alt="" />
    </Link>
  );
}
