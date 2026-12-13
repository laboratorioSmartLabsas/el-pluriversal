import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { StickyNotes } from "@/components/sticky-notes";
import { loosePieces } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { LIBRARY } from "@/lib/paper";

export const metadata: Metadata = {
  title: "Biblioteca",
};

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "medium",
});

export default function MenuPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la sección…</p>}>
      <Biblioteca />
    </Suspense>
  );
}

async function Biblioteca() {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const earlier = await loosePieces("biblioteca");

  return (
    <article className="hold">
      <p className="eyebrow">Sección</p>
      <h1>Biblioteca</h1>
      <StickyNotes notes={LIBRARY} base="/menu" />
      {earlier.length > 0 ? (
        <>
          <h2>Notas anteriores</h2>
          <ul className="piece-list">
            {earlier.map((piece) => (
              <li key={piece.id}>
                <Link href={`/p/${piece.id}`}>
                  <strong>{piece.title}</strong>
                  <span>
                    {piece.authorName}
                    {" · "}
                    {clock.format(piece.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {maestro ? <Composer section="biblioteca" agenda={false} /> : null}
      <EnergyGate />
      <Link href="/" className="hold-back">
        Volver al inicio
      </Link>
    </article>
  );
}
