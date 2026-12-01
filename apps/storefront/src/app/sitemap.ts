import type { MetadataRoute } from "next";
import { commerce } from "@/lib/commerce";
import { env } from "@/lib/env";
import { optional } from "@/lib/resilience";

/** Phase 3: the Shopify provider will need to page through large catalogues here. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, products] = await Promise.all([
    optional(commerce.getCollections(), [], "sitemap collections"),
    optional(commerce.getCollectionProducts("all"), [], "sitemap products"),
  ]);
  return [
    { url: `${env.siteUrl}/`, changeFrequency: "daily", priority: 1 },
    ...collections.map((c) => ({
      url: `${env.siteUrl}/collections/${c.handle}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${env.siteUrl}/products/${p.handle}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
