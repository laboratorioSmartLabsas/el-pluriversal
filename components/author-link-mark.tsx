import type { Author } from "@/lib/autores";

const labels = {
  instagram: "Instagram",
  facebook: "Facebook",
  web: "Página web",
} as const;

export function AuthorLinkMark({ author }: { author: Author }) {
  if (!author.link) return null;
  const label = `${labels[author.link.kind]} de ${author.name}`;

  return (
    <a
      className="author-link-mark"
      href={author.link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      {author.link.kind === "instagram" ? <InstagramMark /> : null}
      {author.link.kind === "facebook" ? <FacebookMark /> : null}
      {author.link.kind === "web" ? <WebMark /> : null}
    </a>
  );
}

function InstagramMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="6" />
      <circle cx="16" cy="16" r="5.2" />
      <circle cx="22.2" cy="9.8" r="1.15" className="author-link-dot" />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        className="author-link-fill"
        d="M18.2 27V17.4h3.2l.5-3.7h-3.7v-2.3c0-1.1.3-1.8 1.9-1.8H22V6.3c-.4-.1-1.6-.2-3-.2-3 0-5 1.8-5 5.1v2.5h-3.3v3.7H14V27h4.2z"
      />
    </svg>
  );
}

function WebMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="10" />
      <path d="M6 16h20M16 6c3.2 3.1 3.2 16.9 0 20M16 6c-3.2 3.1-3.2 16.9 0 20" />
    </svg>
  );
}
