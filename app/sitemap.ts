import type { MetadataRoute } from "next";
import { AUTHORS } from "@/lib/autores";
import { SITE_ORIGIN } from "@/lib/compartir";
import { everyPiece } from "@/lib/comunidad";
import { AGENDA_BANNERS, LIBRARY, SECTIONS, SUBSECTIONS } from "@/lib/paper";

const manifesto = new Date(Date.UTC(2026, 11, 3));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pieces = await everyPiece().catch(() => []);
  const newest = pieces.reduce((latest, piece) => Math.max(latest, piece.updatedAt), manifesto.getTime());

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_ORIGIN, lastModified: new Date(newest), changeFrequency: "weekly", priority: 1 },
    ...SECTIONS.map((section) => ({
      url: `${SITE_ORIGIN}${section.href}`,
      lastModified: new Date(newest),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...SUBSECTIONS.map((note) => ({
      url: `${SITE_ORIGIN}/el-pluriversal/${note.slug}`,
      lastModified: new Date(newest),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...LIBRARY.map((note) => ({
      url: `${SITE_ORIGIN}/menu/${note.slug}`,
      lastModified: new Date(newest),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...AGENDA_BANNERS.map((banner) => ({
      url: `${SITE_ORIGIN}/agenda/${banner.slug}`,
      lastModified: new Date(newest),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...AUTHORS.map((author) => ({
      url: `${SITE_ORIGIN}/autor/${author.slug}`,
      lastModified: new Date(author.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...pieces.map((piece) => ({
      url: `${SITE_ORIGIN}/p/${piece.id}`,
      lastModified: new Date(piece.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return pages;
}
