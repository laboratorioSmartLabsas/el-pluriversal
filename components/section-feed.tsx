import Link from "next/link";
import { cookies } from "next/headers";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { piecesIn } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { shelfOf, type SectionKey } from "@/lib/paper";

export async function SectionFeed({
  section,
  title,
  subsection,
}: {
  section: SectionKey;
  title: string;
  subsection?: string;
}) {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const pieces = await piecesIn(section, subsection);
  const agenda = section === "agenda";
  const note = subsection ? shelfOf(subsection) : null;

  return (
    <article className="hold">
      <p className="eyebrow">{note ? note.parentLabel : agenda ? "Agenda" : "Sección"}</p>
      <h1 className={title.includes(" ") ? undefined : "one-line"}>{title}</h1>
      {pieces.length === 0 ? (
        <p>
          {note
            ? note.empty
            : agenda
              ? "Todavía no hay eventos. Cuando se cree uno, quienes tengan usuario reciben el aviso."
              : "Esta sección todavía no circula. Por ahora el periódico abre en el manifiesto. Estamos juntando la energía."}
        </p>
      ) : (
        <PieceStack pieces={pieces} />
      )}
      {maestro ? <Composer section={section} agenda={agenda} subsection={subsection} /> : null}
      <EnergyGate />
      <Link href={note ? note.parent : "/"} className="hold-back">
        {note ? `Volver a ${note.parentLabel}` : "Volver al inicio"}
      </Link>
    </article>
  );
}
