import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/compartir";

const readers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "PerplexityBot",
  "ClaudeBot",
  "anthropic-ai",
  "Applebot",
  "CCBot",
];

const hidden = ["/maestro", "/perfil", "/mensajes", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: readers, allow: "/", disallow: hidden },
      { userAgent: "*", allow: "/", disallow: hidden },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
