import Link from "next/link";
import { cookies } from "next/headers";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { piecesIn } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { subsectionBySlug, type SectionKey } from "@/lib/paper";

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "medium",
});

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
  const note = subsection ? subsectionBySlug(subsection) : null;

  return (
    <article className="hold">
      <p className="eyebrow">{note ? "El Pluriversal" : agenda ? "Agenda" : "Sección"}</p>
      <h1 className={title.includes(" ") ? undefined : "one-line"}>{title}</h1>
      {pieces.length === 0 ? (
        <p>
          {note
            ? "Todavía no hay publicaciones en esta nota."
            : agenda
              ? "Todavía no hay eventos. Cuando se cree uno, quienes tengan usuario reciben el aviso."
              : "Esta sección todavía no circula. Por ahora el periódico abre en el manifiesto. Estamos juntando la energía."}
        </p>
      ) : (
        <ul className="piece-list">
          {pieces.map((piece) => (
            <li key={piece.id}>
              <Link href={`/p/${piece.id}`}>
                <strong>{piece.title}</strong>
                <span>
                  {piece.authorName}
                  {piece.when ? ` · ${piece.when}` : ""}
                  {piece.place ? ` · ${piece.place}` : ""}
                  {" · "}
                  {clock.format(piece.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {maestro ? <Composer section={section} agenda={agenda} subsection={subsection} /> : null}
      <EnergyGate />
      <Link href={note ? "/el-pluriversal" : "/"} className="hold-back">
        {note ? "Volver a El Pluriversal" : "Volver al inicio"}
      </Link>
    </article>
  );
}
