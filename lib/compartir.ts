import type { Metadata } from "next";

export const SITE_ORIGIN = "https://el-pluriversal.up.railway.app";

export const PAPER_NAME = "Periódico El Pluriversal";

export const LOGO_IMAGE = "/logo.png";

export const HOME_SHARE_IMAGE = "/compartir-inicio.png";

export function paperTitle(detail: string) {
  return `${PAPER_NAME} · ${detail}`;
}

export function openingFragment(text: string, max = 180) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max + 1);
  const space = slice.lastIndexOf(" ");
  const cut = (space > 60 ? slice.slice(0, space) : clean.slice(0, max)).replace(/[.,;:]+$/, "");
  return `${cut}...`;
}

export function absoluteAsset(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function shareMetadata(input: {
  headline: string;
  description: string;
  path: string;
  image: string;
  imageAlt: string;
  width?: number;
  height?: number;
  type?: "website" | "article";
}): Metadata {
  const image = absoluteAsset(input.image);
  return {
    description: input.description,
    alternates: {
      canonical: input.path,
      types: { "text/plain": "/llms.txt" },
    },
    openGraph: {
      title: input.headline,
      description: input.description,
      url: `${SITE_ORIGIN}${input.path}`,
      siteName: "El Pluriversal",
      locale: "es_CO",
      type: input.type ?? "website",
      images: [
        {
          url: image,
          alt: input.imageAlt,
          ...(input.width && input.height
            ? { width: input.width, height: input.height, type: "image/png" as const }
            : {}),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.headline,
      description: input.description,
      images: [image],
    },
  };
}
