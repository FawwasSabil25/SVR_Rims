import type { MetadataRoute } from "next";
import { getPublishedRims } from "@/lib/catalog/query";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const rims = await getPublishedRims();

  return [
    { url: `${baseUrl}/` },
    { url: `${baseUrl}/catalog` },
    { url: `${baseUrl}/categories` },
    ...rims.map((rim) => ({ url: `${baseUrl}/rims/${rim.slug}` })),
  ];
}
