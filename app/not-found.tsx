import Link from "next/link";

export default function NotFound() {
  return (
      <article className="hold">
        <p className="eyebrow">404</p>
        <h1>Esta página no circula</h1>
        <p>El pliego que busca no está en este número.</p>
        <Link href="/" className="hold-link">
          Volver al inicio
        </Link>
      </article>
  );
}
