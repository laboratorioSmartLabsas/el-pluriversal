import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { StickyNotes } from "@/components/sticky-notes";
import { loosePieces } from "@/lib/comunidad";
import { SUBSECTIONS } from "@/lib/paper";
import { publicPage } from "@/lib/seo";
import { openSession, sessionCookie } from "@/lib/maestro";

export const metadata: Metadata = publicPage("/el-pluriversal", "El Pluriversal");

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
          <PieceStack pieces={earlier} />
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
