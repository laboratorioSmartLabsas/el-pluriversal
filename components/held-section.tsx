import Link from "next/link";

export function HeldSection({ title }: { title: string }) {
  return (
    <article className="hold">
      <p className="eyebrow">Sección en prensa</p>
      <h1>{title}</h1>
      <p>
        Esta sección todavía no circula. Por ahora el periódico abre en el
        manifiesto.
      </p>
      <Link href="/" className="hold-link">
        Volver al inicio
      </Link>
    </article>
  );
}
