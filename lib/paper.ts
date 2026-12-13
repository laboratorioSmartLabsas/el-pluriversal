export const PAYMENT_URL = "https://checkout.nequi.wompi.co/l/mPyPmw";

export const INSTAGRAM_URL =
  "https://www.instagram.com/pluriversal?gwpx=MXE5NDhyN3hsdzNpMA%3D%3D&utm_source=qr";

export const INSTAGRAM_HANDLE = "@pluriversal";

export const SECTIONS = [
  { href: "/el-pluriversal", label: "El Pluriversal", key: "el-pluriversal" },
  { href: "/menu", label: "Biblioteca", key: "biblioteca" },
  { href: "/wunderkammer", label: "Wunderkammer", key: "wunderkammer" },
  { href: "/agenda", label: "Agenda cultural", key: "agenda" },
] as const;

export const SUBSECTIONS = [
  { slug: "diario", title: "Diario" },
  { slug: "documentos-desclasificados", title: "Documentos desclasificados" },
  { slug: "el-evangelio-segun-yo", title: "El evangelio según yo" },
  { slug: "informes-desde-el-frente", title: "Informes desde el frente" },
] as const;

export type SubsectionSlug = (typeof SUBSECTIONS)[number]["slug"];

export function subsectionBySlug(slug: string) {
  return SUBSECTIONS.find((item) => item.slug === slug) ?? null;
}

export type SectionKey = (typeof SECTIONS)[number]["key"];

export type SectionHref = (typeof SECTIONS)[number]["href"];

export const CHOICE_COPY =
  "Con su energía crearemos arte y cultura para hacer la guerra al olvido la oscuridad y la muerte, a continuación se dirige a poner dinero en el inventario para que el Pluriversal y todos nosotros niños sigamos creciendo.";

export const LATER_COPY =
  "No se me preocupe, no pasa nada. Recuerde que en el pluriversal todo es gratis. La energía no se cobra, la energía se brinda. Otro día tendrás energía para apoyarnos en esta noble y humilde causa. Recuerda volver a este link y sumar tu energía si el pluriversal te ha sumado alguna energía. Ley de la balanza.";
