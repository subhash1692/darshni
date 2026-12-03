import type { MetadataRoute } from "next";
import { POLICY_HANDLES } from "@darshni/commerce";
import { commerce } from "@/lib/commerce";
import { env } from "@/lib/env";
import { optional } from "@/lib/resilience";

/** Phase 3: the Shopify provider will need to page through large catalogues here. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const policies = (
    await Promise.all(
      POLICY_HANDLES.map((h) => optional(commerce.getPolicy(h), null, `sitemap policy ${h}`)),
    )
  ).filter((p) => p !== null);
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
    ...policies.map((p) => ({
      url: `${env.siteUrl}/policies/${p.handle}`,
      changeFrequency: "monthly" as const,
      priority: 0.3,
    })),
    ...products.map((p) => ({
      url: `${env.siteUrl}/products/${p.handle}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
