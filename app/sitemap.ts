import type { MetadataRoute } from "next";
import { publicUrls } from "@/lib/indice";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return publicUrls();
}
