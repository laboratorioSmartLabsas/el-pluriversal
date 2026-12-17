import Link from "next/link";
import { cookies } from "next/headers";
import { ClassifiedBoard } from "@/components/classified-board";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { BlockPager } from "@/components/block-pager";
import { blockHref, blockSlice } from "@/lib/bloque";
import { piecesIn } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { shelfOf, type SectionKey } from "@/lib/paper";

export async function SectionFeed({
  section,
  title,
  subsection,
  paged = false,
  page,
  path,
}: {
  section: SectionKey;
  title: string;
  subsection?: string;
  paged?: boolean;
  page?: string;
  path?: string;
}) {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const all = await piecesIn(section, subsection);
  const block = paged ? blockSlice(all, page) : { page: 1, pages: 1, items: all };
  const pieces = block.items;
  const agenda = section === "agenda";
  const classified = subsection === "clasificados";
  const note = subsection ? shelfOf(subsection) : null;

  return (
    <article className={classified ? "hold classified-page" : "hold"}>
      <p className="eyebrow">{note ? note.parentLabel : agenda ? "Agenda" : "Sección"}</p>
      <h1 className={title.includes(" ") ? undefined : "one-line"}>{title}</h1>
      {pieces.length === 0 ? (
        <p>
          {classified
            ? "Todavía no hay avisos. Cuando se publique una imagen, un texto, o las dos cosas, el aviso entra en esta página."
            : note
              ? note.empty
              : agenda
                ? "Todavía no hay eventos. Cuando se cree uno, quienes tengan usuario reciben el aviso."
                : "Esta sección todavía no circula. Por ahora el periódico abre en el manifiesto. Estamos juntando la energía."}
        </p>
      ) : classified ? (
        <ClassifiedBoard pieces={pieces} />
      ) : (
        <div id="bloque">
          <PieceStack pieces={pieces} />
        </div>
      )}
      {paged && path ? (
        <BlockPager
          previous={block.page > 1 ? blockHref(path, block.page - 1) : null}
          next={block.page < block.pages ? blockHref(path, block.page + 1) : null}
        />
      ) : null}
      {maestro ? <Composer section={section} agenda={agenda} subsection={subsection} /> : null}
      <EnergyGate />
      <Link href={note ? note.parent : "/"} className="hold-back">
        {note ? `Volver a ${note.parentLabel}` : "Volver al inicio"}
      </Link>
    </article>
  );
}
