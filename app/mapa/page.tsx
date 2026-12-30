import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AUTHORS } from "@/lib/autores";
import { everyPiece } from "@/lib/comunidad";
import { AGENDA_BANNERS, LIBRARY, SECTIONS, SUBSECTIONS } from "@/lib/paper";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/mapa", "Mapa del sitio");

export default function MapaPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo el mapa…</p>}>
      <Mapa />
    </Suspense>
  );
}

async function Mapa() {
  const pieces = await everyPiece();
  const ordered = [...pieces].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <article className="hold site-map">
      <p className="eyebrow">Periódico</p>
      <h1>Mapa del sitio</h1>
      <p>Las secciones, los autores y los textos públicos de El Pluriversal.</p>

      <h2>Secciones</h2>
      <ul>
        <li>
          <Link href="/">Inicio</Link>
        </li>
        {SECTIONS.map((section) => (
          <li key={section.href}>
            <Link href={section.href}>{section.label}</Link>
          </li>
        ))}
        {SUBSECTIONS.map((note) => (
          <li key={note.slug}>
            <Link href={`/el-pluriversal/${note.slug}`}>{note.title}</Link>
          </li>
        ))}
        {LIBRARY.map((note) => (
          <li key={note.slug}>
            <Link href={`/menu/${note.slug}`}>{note.title}</Link>
          </li>
        ))}
        {AGENDA_BANNERS.map((banner) => (
          <li key={banner.slug}>
            <Link href={`/agenda/${banner.slug}`}>{banner.title}</Link>
          </li>
        ))}
      </ul>

      <h2>Autores</h2>
      <ul>
        {AUTHORS.map((author) => (
          <li key={author.slug}>
            <Link href={`/autor/${author.slug}`}>{author.name}</Link>
          </li>
        ))}
      </ul>

      <h2>Publicaciones</h2>
      {ordered.length === 0 ? (
        <p>Todavía no hay publicaciones.</p>
      ) : (
        <ul>
          {ordered.map((piece) => (
            <li key={piece.id}>
              <Link href={`/p/${piece.id}`}>{piece.title}</Link>
              <span> · {piece.authorName}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
