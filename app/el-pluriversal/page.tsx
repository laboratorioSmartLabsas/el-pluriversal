import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { StickyNotes } from "@/components/sticky-notes";
import { loosePieces } from "@/lib/comunidad";
import { SUBSECTIONS } from "@/lib/paper";
import { openSession, sessionCookie } from "@/lib/maestro";

export const metadata: Metadata = {
  title: "El Pluriversal",
};

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "medium",
});

export default function ElPluriversalPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo la sección…</p>}>
      <ElPluriversal />
    </Suspense>
  );
}

async function ElPluriversal() {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const earlier = await loosePieces();

  return (
    <article className="hold">
      <p className="eyebrow">Sección</p>
      <h1>El Pluriversal</h1>
      <StickyNotes notes={SUBSECTIONS} base="/el-pluriversal" />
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
      {maestro ? <Composer section="el-pluriversal" agenda={false} /> : null}
      <EnergyGate />
      <Link href="/" className="hold-back">
        Volver al inicio
      </Link>
    </article>
  );
}
