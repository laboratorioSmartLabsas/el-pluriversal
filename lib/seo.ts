import type { Metadata } from "next";
import { AUTHORS } from "@/lib/autores";
import { absoluteAsset, LOGO_IMAGE, openingFragment, PAPER_NAME, paperTitle, shareMetadata, SITE_ORIGIN } from "@/lib/compartir";
import type { Publication } from "@/lib/comunidad";
import { AGENDA_BANNERS, INSTAGRAM_HANDLE, LIBRARY, SECTIONS, SUBSECTIONS } from "@/lib/paper";

export const PAPER_SUMMARY =
  "Periódico digital de Medellín, planeta Tierra. Manifiesto Pluriversal del 03/12/2026. Poesía, documentos, autores y agenda cultural.";

const PAGES: Record<string, string> = {
  "/el-pluriversal":
    "La sección del periódico: clasificados, documentos desclasificados, el evangelio según yo e informes desde el frente.",
  "/el-pluriversal/clasificados": "Clasificados de El Pluriversal.",
  "/el-pluriversal/documentos-desclasificados": "Documentos desclasificados del periódico.",
  "/el-pluriversal/el-evangelio-segun-yo": "El evangelio según yo.",
  "/el-pluriversal/informes-desde-el-frente": "Informes desde el frente.",
  "/menu": "Biblioteca del periódico: autores y textos.",
  "/menu/biblioteca-de-autores": "Autores de El Pluriversal, con su biografía y sus publicaciones.",
  "/menu/biblioteca-general": "Textos de la biblioteca general.",
  "/wunderkammer": "Wunderkammer, la cámara de maravillas del periódico.",
  "/agenda": "Agenda cultural de El Pluriversal: eventos, aliados y lugares.",
  "/agenda/eventos": "Eventos de la agenda cultural de El Pluriversal.",
  "/agenda/aliados": "Aliados de la agenda cultural de El Pluriversal.",
  "/agenda/lugares": "Lugares de la agenda cultural de El Pluriversal.",
  "/mapa": "Mapa del sitio de El Pluriversal: secciones, autores y publicaciones.",
};

export function publicPage(path: string, title: string): Metadata {
  return {
    title,
    ...shareMetadata({
      headline: paperTitle(title),
      description: PAGES[path] ?? PAPER_SUMMARY,
      path,
      image: LOGO_IMAGE,
      imageAlt: PAPER_NAME,
    }),
  };
}

export function publisherNode() {
  return {
    "@type": "NewsMediaOrganization",
    "@id": `${SITE_ORIGIN}/#periodico`,
    name: PAPER_NAME,
    url: SITE_ORIGIN,
    logo: {
      "@type": "ImageObject",
      url: absoluteAsset(LOGO_IMAGE),
    },
    description: PAPER_SUMMARY,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Medellín",
      addressCountry: "CO",
    },
    sameAs: ["https://www.instagram.com/pluriversal"],
    identifier: INSTAGRAM_HANDLE,
  };
}

export function websiteNode() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      publisherNode(),
      {
        "@type": "WebSite",
        name: PAPER_NAME,
        url: SITE_ORIGIN,
        description: PAPER_SUMMARY,
        inLanguage: "es",
        publisher: { "@id": `${SITE_ORIGIN}/#periodico` },
      },
    ],
  };
}

export function articleNode(piece: Publication) {
  const author = (piece.authorSlug && AUTHORS.find((item) => item.slug === piece.authorSlug)) || null;
  const url = `${SITE_ORIGIN}/p/${piece.id}`;
  const section = SECTIONS.find((item) => item.key === piece.section);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: piece.title,
        description: openingFragment(piece.body, 280),
        articleBody: piece.body,
        inLanguage: "es",
        datePublished: new Date(piece.createdAt).toISOString(),
        dateModified: new Date(piece.updatedAt).toISOString(),
        mainEntityOfPage: url,
        isAccessibleForFree: true,
        image: absoluteAsset(piece.image || author?.photo || LOGO_IMAGE),
        author: author
          ? {
              "@type": "Person",
              name: piece.authorName,
              url: `${SITE_ORIGIN}/autor/${author.slug}`,
            }
          : {
              "@type": piece.section === "agenda" ? "Organization" : "Person",
              name: piece.authorName,
            },
        publisher: publisherNode(),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_ORIGIN },
          ...(section
            ? [{ "@type": "ListItem", position: 2, name: section.label, item: `${SITE_ORIGIN}${section.href}` }]
            : []),
          { "@type": "ListItem", position: section ? 3 : 2, name: piece.title, item: url },
        ],
      },
      ...(piece.section === "agenda" && piece.startsAt
        ? [
            {
              "@type": "Event",
              name: piece.title,
              description: openingFragment(piece.body, 280),
              startDate: new Date(piece.startsAt).toISOString(),
              eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
              eventStatus: "https://schema.org/EventScheduled",
              inLanguage: "es",
              url,
              image: absoluteAsset(piece.image || LOGO_IMAGE),
              location: {
                "@type": "Place",
                name: piece.place,
                address: { "@type": "PostalAddress", addressCountry: "CO" },
              },
              organizer: { "@type": "Organization", name: piece.authorName },
            },
          ]
        : []),
    ],
  };
}

export function personNode(author: (typeof AUTHORS)[number]) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: author.name,
    description: openingFragment(author.bio, 400),
    image: absoluteAsset(author.photo),
    url: `${SITE_ORIGIN}/autor/${author.slug}`,
    affiliation: publisherNode(),
    ...(author.link ? { sameAs: [author.link.href] } : {}),
  };
}

export function llmsText(pieces: Publication[]) {
  const lines = [
    `# ${PAPER_NAME}`,
    "",
    `> ${PAPER_SUMMARY}`,
    "",
    "Periódico de libre lectura, publicado en Medellín. Los textos están en español. Cada publicación tiene su propia dirección, su autor y el fragmento con el que abre.",
    `Mapa del sitio: ${SITE_ORIGIN}/mapa`,
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    "",
    "## Secciones",
    `- [Inicio](${SITE_ORIGIN}/): manifiesto del 03/12/2026.`,
    ...SECTIONS.map((section) => `- [${section.label}](${SITE_ORIGIN}${section.href}): ${PAGES[section.href]}`),
    ...SUBSECTIONS.map(
      (note) => `- [${note.title}](${SITE_ORIGIN}/el-pluriversal/${note.slug}): ${PAGES[`/el-pluriversal/${note.slug}`]}`,
    ),
    ...LIBRARY.map(
      (note) => `- [${note.title}](${SITE_ORIGIN}/menu/${note.slug}): ${PAGES[`/menu/${note.slug}`]}`,
    ),
    ...AGENDA_BANNERS.map(
      (banner) =>
        `- [${banner.title}](${SITE_ORIGIN}/agenda/${banner.slug}): ${PAGES[`/agenda/${banner.slug}`]}`,
    ),
    "",
    "## Autores",
    ...AUTHORS.map(
      (author) => `- [${author.name}](${SITE_ORIGIN}/autor/${author.slug}): ${openingFragment(author.bio, 180)}`,
    ),
    "",
    "## Publicaciones",
    ...[...pieces]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 200)
      .map(
        (piece) =>
          `- [${piece.title}](${SITE_ORIGIN}/p/${piece.id}): ${piece.authorName}. ${openingFragment(piece.body, 180)}`,
      ),
    "",
  ];
  return lines.join("\n");
}
