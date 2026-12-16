import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { StickyNotes } from "@/components/sticky-notes";
import { loosePieces } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { LIBRARY } from "@/lib/paper";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/menu", "Biblioteca");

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
          <PieceStack pieces={earlier} />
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
