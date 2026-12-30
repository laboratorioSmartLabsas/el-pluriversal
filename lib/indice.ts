import { AUTHORS } from "@/lib/autores";
import { SITE_ORIGIN } from "@/lib/compartir";
import { everyPiece, type Publication } from "@/lib/comunidad";
import { AGENDA_BANNERS, LIBRARY, SECTIONS, SUBSECTIONS } from "@/lib/paper";

export const INDEXNOW_KEY = "1e040be4235c6662f9ba55c0535bb510";

const manifesto = Date.UTC(2026, 11, 3);

export type PublicUrl = {
  url: string;
  lastModified: Date;
  changeFrequency: "weekly" | "monthly";
  priority: number;
};

export async function publicUrls(): Promise<PublicUrl[]> {
  const pieces = await everyPiece().catch(() => [] as Publication[]);
  const newest = pieces.reduce((latest, piece) => Math.max(latest, piece.updatedAt), manifesto);
  const fresh = new Date(newest);

  return [
    { url: SITE_ORIGIN, lastModified: fresh, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_ORIGIN}/mapa`, lastModified: fresh, changeFrequency: "weekly", priority: 0.8 },
    ...SECTIONS.map((section) => ({
      url: `${SITE_ORIGIN}${section.href}`,
      lastModified: fresh,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...SUBSECTIONS.map((note) => ({
      url: `${SITE_ORIGIN}/el-pluriversal/${note.slug}`,
      lastModified: fresh,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...LIBRARY.map((note) => ({
      url: `${SITE_ORIGIN}/menu/${note.slug}`,
      lastModified: fresh,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...AGENDA_BANNERS.map((banner) => ({
      url: `${SITE_ORIGIN}/agenda/${banner.slug}`,
      lastModified: fresh,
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
}

export async function notifyIndexNow(urls: string[]) {
  const host = new URL(SITE_ORIGIN).host;
  const unique = [...new Set(urls)].filter((url) => url.startsWith(SITE_ORIGIN));
  if (unique.length === 0) return;
  const body = JSON.stringify({
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList: unique.slice(0, 10000),
  });
  await Promise.allSettled(
    ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"].map((endpoint) =>
      fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json; charset=utf-8" },
        body,
      }),
    ),
  );
}

export async function notifyPublicIndex() {
  const urls = await publicUrls();
  await notifyIndexNow(urls.map((item) => item.url));
}
