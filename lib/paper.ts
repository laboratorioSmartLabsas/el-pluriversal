export const PAYMENT_URL = "https://checkout.nequi.wompi.co/l/mPyPmw";

export const INSTAGRAM_URL =
  "https://www.instagram.com/pluriversal?gwpx=MXE5NDhyN3hsdzNpMA%3D%3D&utm_source=qr";

export const PLURIVERSAL_INSTAGRAM =
  "https://www.instagram.com/pluriversal?dmpr=MXE5NDhyN3hsdzNpMA%3D%3D&utm_source=qr";

export const INSTAGRAM_HANDLE = "@pluriversal";

export const SECTIONS = [
  { href: "/el-pluriversal", label: "El Pluriversal", key: "el-pluriversal" },
  { href: "/menu", label: "Biblioteca", key: "biblioteca" },
  { href: "/wunderkammer", label: "Wunderkammer", key: "wunderkammer" },
  { href: "/agenda", label: "Agenda cultural", key: "agenda" },
] as const;

export const SUBSECTIONS = [
  { slug: "clasificados", title: "Clasificados" },
  { slug: "documentos-desclasificados", title: "Documentos desclasificados" },
  { slug: "el-evangelio-segun-yo", title: "El evangelio según yo" },
  { slug: "informes-desde-el-frente", title: "Informes desde el frente" },
] as const;

export const LIBRARY = [
  { slug: "biblioteca-de-autores", title: "Biblioteca de autores" },
  { slug: "biblioteca-general", title: "Biblioteca general" },
] as const;

export const AGENDA_BANNERS = [
  { slug: "eventos", title: "Eventos" },
  { slug: "aliados", title: "Aliados" },
  { slug: "lugares", title: "Lugares" },
] as const;

export type SubsectionSlug = (typeof SUBSECTIONS)[number]["slug"];

export function subsectionBySlug(slug: string) {
  return SUBSECTIONS.find((item) => item.slug === slug) ?? null;
}

export function libraryBySlug(slug: string) {
  return LIBRARY.find((item) => item.slug === slug) ?? null;
}

export function shelfOf(slug: string) {
  const note = subsectionBySlug(slug);
  if (note) {
    return {
      ...note,
      parent: "/el-pluriversal",
      parentLabel: "El Pluriversal",
      empty: "Todavía no hay publicaciones en esta nota.",
    };
  }
  const shelf = libraryBySlug(slug);
  if (shelf) {
    return {
      ...shelf,
      parent: "/menu",
      parentLabel: "Biblioteca",
      empty: "Todavía no hay publicaciones en esta biblioteca.",
    };
  }
  return null;
}

export function placeOf(piece: { section: string; subsection: string }) {
  if (piece.subsection) {
    const shelf = shelfOf(piece.subsection);
    if (shelf) return shelf.title;
  }
  return SECTIONS.find((section) => section.key === piece.section)?.label ?? "Publicación";
}

export const SUBMISSION_EMAIL = "Periodicopluriversal@gmail.com";

export const SUBMISSION_MAILTO = `mailto:${SUBMISSION_EMAIL}?subject=${encodeURIComponent("Texto para El Pluriversal")}&body=${encodeURIComponent("Nombre:\nTítulo:\n\nTexto:\n")}`;

export const ENERGY_INVITE =
  "Si considera pertinente y oportuno sumarse al Pluriversal para poner bonito el universo sume algo de su energía.";

export type SectionKey = (typeof SECTIONS)[number]["key"];

export type SectionHref = (typeof SECTIONS)[number]["href"];

export const CHOICE_COPY =
  "Con su energía crearemos arte y cultura para hacer la guerra al olvido la oscuridad y la muerte, a continuación se dirige a poner dinero en el inventario para que el Pluriversal y todos nosotros niños sigamos creciendo.";

export const LATER_COPY =
  "No se me preocupe, no pasa nada. Recuerde que en el pluriversal todo es gratis. La energía no se cobra, la energía se brinda. Otro día tendrás energía para apoyarnos en esta noble y humilde causa. Recuerda volver a este link y sumar tu energía si el pluriversal te ha sumado alguna energía. Ley de la balanza.";
