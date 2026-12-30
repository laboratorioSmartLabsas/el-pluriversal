import Link from "next/link";
import { cookies } from "next/headers";
import { ClassifiedBoard } from "@/components/classified-board";
import { Composer } from "@/components/composer";
import { EnergyGate } from "@/components/energy-gate";
import { PieceStack } from "@/components/piece-sheet";
import { BlockPager } from "@/components/block-pager";
import { blockHref, blockSlice } from "@/lib/bloque";
import { piecesByPoints } from "@/lib/cifras";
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
  pageSize,
}: {
  section: SectionKey;
  title: string;
  subsection?: string;
  paged?: boolean;
  page?: string;
  path?: string;
  pageSize?: number;
}) {
  const maestro = await openSession((await cookies()).get(sessionCookie.name)?.value);
  const listed = await piecesIn(section, subsection);
  const ranked =
    section === "wunderkammer" || subsection === "biblioteca-general" ? await piecesByPoints(listed) : listed;
  const block = paged ? blockSlice(ranked, page, pageSize) : { page: 1, pages: 1, items: ranked };
  const pieces = block.items;
  const agenda = section === "agenda";
  const classified = subsection === "clasificados";
  const note = subsection ? shelfOf(subsection) : null;

  return (
    <article className={classified ? "hold classified-page" : "hold"}>
      {agenda ? null : (
        <>
          <p className="eyebrow">{note ? note.parentLabel : "Sección"}</p>
          <h1 className={title.includes(" ") ? undefined : "one-line"}>{title}</h1>
        </>
      )}
      {pieces.length === 0 ? (
        <p>
          {classified
            ? "Todavía no hay avisos. Cuando se publique una imagen, un texto, o las dos cosas, el aviso entra en esta página."
            : note
              ? note.empty
              : agenda
                ? "En este momento no hay próximos eventos publicados."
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
      <Link href={note ? note.parent : agenda ? "/agenda" : "/"} className="hold-back">
        {note ? `Volver a ${note.parentLabel}` : agenda ? "Volver a la agenda" : "Volver al inicio"}
      </Link>
    </article>
  );
}
